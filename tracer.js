/**
 * LetterTracer:
 * - Smooth Pointer-Event drawing canvas (mouse, touch, stylus)
 * - Auto-fitted letter guide rendering (aligned 1:1 with evaluation grid)
 * - Live trace tracking (coverage & on-path accuracy as you draw)
 * - Strict bidirectional shape verification:
 *   - Stage 1 (Guided): tight on-path precision, checkpoint coverage, outlier rejection, anti-scribble check
 *   - Stage 2 (Memory): bounding-box size sanity + center-aligned & gentle scale search with tight tolerance
 */
(function () {
  const LOGICAL_SIZE = 420;
  const EVAL_SIZE = 240;
  const TO_EVAL = EVAL_SIZE / LOGICAL_SIZE;
  const TO_LOGICAL = LOGICAL_SIZE / EVAL_SIZE;

  class LetterTracer {
    constructor(guideCanvas, drawCanvas, options = {}) {
      this.guideCanvas = guideCanvas;
      this.drawCanvas = drawCanvas;
      this.guideCtx = guideCanvas.getContext('2d');
      this.drawCtx = drawCanvas.getContext('2d');

      this.onStrokeChange = options.onStrokeChange || (() => {});
      this.onLiveProgress = options.onLiveProgress || (() => {});

      this.strokes = [];
      this.currentStroke = null;
      this.isDrawing = false;
      this.brushMode = 'rainbow';
      this.rainbowHue = 0;

      this.letterChar = '';
      this.fontFamily = 'sans-serif';
      this.fontSize = 240;
      this.showGuide = true;
      this.missedCheckpoints = [];
      this.offTrackPoints = [];

      this.model = null; // { checkpoints, distGrid, inkCount, bbox, expectedPoints }

      this._setupCanvasResolution();
      this._bindEvents();
    }

    _setupCanvasResolution() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      [this.guideCanvas, this.drawCanvas].forEach((canvas) => {
        canvas.width = LOGICAL_SIZE * dpr;
        canvas.height = LOGICAL_SIZE * dpr;
      });
      this.guideCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.drawCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    _getPointerPos(e) {
      const rect = this.drawCanvas.getBoundingClientRect();
      const scaleX = LOGICAL_SIZE / rect.width;
      const scaleY = LOGICAL_SIZE / rect.height;
      return {
        x: Math.max(0, Math.min(LOGICAL_SIZE, (e.clientX - rect.left) * scaleX)),
        y: Math.max(0, Math.min(LOGICAL_SIZE, (e.clientY - rect.top) * scaleY))
      };
    }

    _bindEvents() {
      const canvas = this.drawCanvas;

      canvas.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        canvas.setPointerCapture(e.pointerId);

        const pos = this._getPointerPos(e);
        this.isDrawing = true;
        this.missedCheckpoints = [];
        this.offTrackPoints = [];
        this.renderGuide();

        this.currentStroke = {
          mode: this.brushMode,
          startHue: this.rainbowHue,
          points: [pos]
        };
        this.strokes.push(this.currentStroke);
        this.renderStrokes();
        this.onStrokeChange(this.strokes.length);
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!this.isDrawing || !this.currentStroke) return;
        e.preventDefault();
        const pos = this._getPointerPos(e);
        const pts = this.currentStroke.points;
        const last = pts[pts.length - 1];
        const dist = Math.hypot(pos.x - last.x, pos.y - last.y);
        if (dist >= 2.2) {
          pts.push(pos);
          this.rainbowHue = (this.rainbowHue + dist * 0.6) % 360;
          this.renderStrokes();
          this._emitLiveProgress();
        }
      });

      const endStroke = (e) => {
        if (!this.isDrawing) return;
        this.isDrawing = false;
        this.currentStroke = null;
        if (e && e.pointerId !== undefined) {
          try {
            canvas.releasePointerCapture(e.pointerId);
          } catch (_) {}
        }
        this.renderStrokes();
        this.onStrokeChange(this.strokes.length);
        this._emitLiveProgress();
      };

      canvas.addEventListener('pointerup', endStroke);
      canvas.addEventListener('pointercancel', endStroke);
    }

    setBrush(mode) {
      this.brushMode = mode;
    }

    setLetter(char, fontFamily, showGuide = true) {
      this.letterChar = char;
      this.fontFamily = fontFamily || 'sans-serif';
      this.showGuide = showGuide;
      this.missedCheckpoints = [];
      this.offTrackPoints = [];
      this.clearDrawing(false);
      this._buildLetterModel();
      this.renderGuide();
      this._emitLiveProgress();
    }

    setShowGuide(showGuide) {
      this.showGuide = showGuide;
      this.renderGuide();
    }

    clearDrawing(notify = true) {
      this.strokes = [];
      this.currentStroke = null;
      this.isDrawing = false;
      this.missedCheckpoints = [];
      this.offTrackPoints = [];
      this.drawCtx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
      this.renderGuide();
      if (notify) {
        this.onStrokeChange(0);
        this._emitLiveProgress();
      }
    }

    undo() {
      if (!this.strokes.length) return;
      this.strokes.pop();
      this.missedCheckpoints = [];
      this.offTrackPoints = [];
      this.renderStrokes();
      this.renderGuide();
      this.onStrokeChange(this.strokes.length);
      this._emitLiveProgress();
    }

    hasDrawing() {
      return this.strokes.some((s) => s.points.length >= 2);
    }

    _computeFontSize(ctx, char, fontFamily) {
      let size = 250;
      ctx.font = `600 ${size}px ${fontFamily}`;
      const metrics = ctx.measureText(char);
      const maxWidth = 316;
      if (metrics.width > maxWidth) {
        size = Math.floor(size * (maxWidth / metrics.width));
      }
      if (
        typeof metrics.actualBoundingBoxAscent === 'number' &&
        typeof metrics.actualBoundingBoxDescent === 'number'
      ) {
        const totalH = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
        if (totalH > 316) {
          size = Math.floor(size * (316 / totalH));
        }
      }
      return Math.max(120, size);
    }

    _buildLetterModel() {
      const off = document.createElement('canvas');
      off.width = EVAL_SIZE;
      off.height = EVAL_SIZE;
      const ctx = off.getContext('2d', { willReadFrequently: true });

      this.fontSize = this._computeFontSize(this.guideCtx, this.letterChar, this.fontFamily);

      ctx.clearRect(0, 0, EVAL_SIZE, EVAL_SIZE);
      ctx.save();
      ctx.scale(TO_EVAL, TO_EVAL);
      ctx.font = `600 ${this.fontSize}px ${this.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#000000';
      ctx.fillText(this.letterChar, LOGICAL_SIZE / 2, LOGICAL_SIZE / 2 + 6);
      ctx.restore();

      const img = ctx.getImageData(0, 0, EVAL_SIZE, EVAL_SIZE).data;
      const totalCells = EVAL_SIZE * EVAL_SIZE;
      const distGrid = new Float32Array(totalCells);
      const inkPoints = [];

      let minX = EVAL_SIZE;
      let minY = EVAL_SIZE;
      let maxX = 0;
      let maxY = 0;

      for (let y = 0; y < EVAL_SIZE; y++) {
        for (let x = 0; x < EVAL_SIZE; x++) {
          const idx = y * EVAL_SIZE + x;
          const alpha = img[idx * 4 + 3];
          if (alpha > 80) {
            distGrid[idx] = 0;
            inkPoints.push({ x, y });
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          } else {
            distGrid[idx] = 1e6;
          }
        }
      }

      // 2-pass chamfer distance transform
      const SQRT2 = 1.4142135;
      for (let y = 0; y < EVAL_SIZE; y++) {
        for (let x = 0; x < EVAL_SIZE; x++) {
          const idx = y * EVAL_SIZE + x;
          let d = distGrid[idx];
          if (d === 0) continue;
          if (x > 0) d = Math.min(d, distGrid[idx - 1] + 1);
          if (y > 0) {
            d = Math.min(d, distGrid[idx - EVAL_SIZE] + 1);
            if (x > 0) d = Math.min(d, distGrid[idx - EVAL_SIZE - 1] + SQRT2);
            if (x < EVAL_SIZE - 1) d = Math.min(d, distGrid[idx - EVAL_SIZE + 1] + SQRT2);
          }
          distGrid[idx] = d;
        }
      }
      for (let y = EVAL_SIZE - 1; y >= 0; y--) {
        for (let x = EVAL_SIZE - 1; x >= 0; x--) {
          const idx = y * EVAL_SIZE + x;
          let d = distGrid[idx];
          if (x < EVAL_SIZE - 1) d = Math.min(d, distGrid[idx + 1] + 1);
          if (y < EVAL_SIZE - 1) {
            d = Math.min(d, distGrid[idx + EVAL_SIZE] + 1);
            if (x < EVAL_SIZE - 1) d = Math.min(d, distGrid[idx + EVAL_SIZE + 1] + SQRT2);
            if (x > 0) d = Math.min(d, distGrid[idx + EVAL_SIZE - 1] + SQRT2);
          }
          distGrid[idx] = d;
        }
      }

      // Dense checkpoints (every 9px in 240x240) covering every part of the letter
      const checkpoints = [];
      const minSpacingSq = 9 * 9;
      for (let i = 0; i < inkPoints.length; i++) {
        const pt = inkPoints[i];
        let tooClose = false;
        for (let j = 0; j < checkpoints.length; j++) {
          const cp = checkpoints[j];
          const dx = pt.x - cp.x;
          const dy = pt.y - cp.y;
          if (dx * dx + dy * dy < minSpacingSq) {
            tooClose = true;
            break;
          }
        }
        if (!tooClose) {
          checkpoints.push(pt);
        }
      }

      const bbox = {
        minX,
        minY,
        maxX,
        maxY,
        width: Math.max(1, maxX - minX),
        height: Math.max(1, maxY - minY),
        cx: (minX + maxX) / 2,
        cy: (minY + maxY) / 2
      };

      this.model = {
        checkpoints,
        distGrid,
        inkCount: inkPoints.length,
        bbox
      };
    }

    renderGuide() {
      const ctx = this.guideCtx;
      ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

      // Notebook writing guides
      ctx.save();
      ctx.lineWidth = 1.5;

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.beginPath();
      ctx.moveTo(24, 92);
      ctx.lineTo(LOGICAL_SIZE - 24, 92);
      ctx.moveTo(24, LOGICAL_SIZE - 92);
      ctx.lineTo(LOGICAL_SIZE - 24, LOGICAL_SIZE - 92);
      ctx.stroke();

      ctx.setLineDash([7, 7]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
      ctx.beginPath();
      ctx.moveTo(24, LOGICAL_SIZE / 2);
      ctx.lineTo(LOGICAL_SIZE - 24, LOGICAL_SIZE / 2);
      ctx.moveTo(LOGICAL_SIZE / 2, 24);
      ctx.lineTo(LOGICAL_SIZE / 2, LOGICAL_SIZE - 24);
      ctx.stroke();
      ctx.restore();

      if (this.showGuide && this.letterChar) {
        ctx.save();
        ctx.font = `600 ${this.fontSize}px ${this.fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.fillStyle = 'rgba(148, 163, 184, 0.24)';
        ctx.fillText(this.letterChar, LOGICAL_SIZE / 2, LOGICAL_SIZE / 2 + 6);

        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)';
        ctx.strokeText(this.letterChar, LOGICAL_SIZE / 2, LOGICAL_SIZE / 2 + 6);
        ctx.restore();
      } else if (!this.showGuide) {
        ctx.save();
        ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
        ctx.font = '700 18px "Nunito", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Write from memory!', LOGICAL_SIZE / 2, 52);
        ctx.restore();
      }

      // Show missed checkpoints in amber (Stage 1 failure hint)
      if (this.showGuide && this.missedCheckpoints.length > 0) {
        ctx.save();
        this.missedCheckpoints.forEach((cp) => {
          const lx = cp.x * TO_LOGICAL;
          const ly = cp.y * TO_LOGICAL;
          ctx.beginPath();
          ctx.arc(lx, ly, 8, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(lx, ly, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = '#f59e0b';
          ctx.fill();
        });
        ctx.restore();
      }

      // Show off-track markers in red (Stage 1 failure hint)
      if (this.showGuide && this.offTrackPoints.length > 0) {
        ctx.save();
        this.offTrackPoints.forEach((pt) => {
          const lx = pt.x * TO_LOGICAL;
          const ly = pt.y * TO_LOGICAL;
          ctx.beginPath();
          ctx.arc(lx, ly, 6, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
          ctx.fill();
        });
        ctx.restore();
      }
    }

    renderStrokes() {
      const ctx = this.drawCtx;
      ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (const stroke of this.strokes) {
        const pts = stroke.points;
        if (!pts.length) continue;

        if (pts.length === 1) {
          ctx.beginPath();
          ctx.arc(pts[0].x, pts[0].y, 8, 0, Math.PI * 2);
          ctx.fillStyle = stroke.mode === 'rainbow' ? `hsl(${stroke.startHue}, 90%, 55%)` : stroke.mode;
          ctx.fill();
          continue;
        }

        if (stroke.mode === 'rainbow') {
          let hue = stroke.startHue;
          ctx.lineWidth = 15;
          for (let i = 1; i < pts.length; i++) {
            const p0 = pts[i - 1];
            const p1 = pts[i];
            const dist = Math.hypot(p1.x - p0.x, p1.y - p0.y);
            hue = (hue + dist * 0.6) % 360;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = `hsl(${hue}, 88%, 54%)`;
            ctx.stroke();
          }
        } else {
          ctx.beginPath();
          ctx.lineWidth = 15;
          ctx.strokeStyle = stroke.mode;
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length - 1; i++) {
            const midX = (pts[i].x + pts[i + 1].x) / 2;
            const midY = (pts[i].y + pts[i + 1].y) / 2;
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
          }
          const last = pts[pts.length - 1];
          ctx.lineTo(last.x, last.y);
          ctx.stroke();
        }
      }
    }

    _getResampledEvalPoints() {
      const evalPts = [];
      const stepLogical = 4;

      for (const stroke of this.strokes) {
        const pts = stroke.points;
        if (!pts.length) continue;
        evalPts.push({ x: pts[0].x * TO_EVAL, y: pts[0].y * TO_EVAL });

        for (let i = 1; i < pts.length; i++) {
          const p0 = pts[i - 1];
          const p1 = pts[i];
          const dx = p1.x - p0.x;
          const dy = p1.y - p0.y;
          const dist = Math.hypot(dx, dy);
          const steps = Math.max(1, Math.floor(dist / stepLogical));
          for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            evalPts.push({
              x: (p0.x + dx * t) * TO_EVAL,
              y: (p0.y + dy * t) * TO_EVAL
            });
          }
        }
      }
      return evalPts;
    }

    _computeUserBBox(evalPts) {
      let minX = EVAL_SIZE;
      let minY = EVAL_SIZE;
      let maxX = 0;
      let maxY = 0;
      for (let i = 0; i < evalPts.length; i++) {
        const p = evalPts[i];
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      return {
        minX,
        minY,
        maxX,
        maxY,
        width: Math.max(1, maxX - minX),
        height: Math.max(1, maxY - minY),
        cx: (minX + maxX) / 2,
        cy: (minY + maxY) / 2
      };
    }

    _scoreTransformed(evalPts, tx, ty, scale, tol, outlierDist, checkRadius) {
      const { checkpoints, distGrid, bbox } = this.model;
      const cx = bbox.cx;
      const cy = bbox.cy;

      let onPath = 0;
      let farOutliers = 0;
      const offTrack = [];

      for (let i = 0; i < evalPts.length; i++) {
        const px = Math.round((evalPts[i].x - cx) * scale + cx + tx);
        const py = Math.round((evalPts[i].y - cy) * scale + cy + ty);
        if (px < 0 || px >= EVAL_SIZE || py < 0 || py >= EVAL_SIZE) {
          farOutliers++;
          continue;
        }
        const d = distGrid[py * EVAL_SIZE + px];
        if (d <= tol) {
          onPath++;
        } else if (d > outlierDist) {
          farOutliers++;
          if (i % 3 === 0) {
            offTrack.push({ x: evalPts[i].x, y: evalPts[i].y });
          }
        }
      }

      const precision = onPath / evalPts.length;
      const outlierRatio = farOutliers / evalPts.length;

      const rSq = checkRadius * checkRadius;
      const missed = [];
      let covered = 0;

      const stride = evalPts.length > 400 ? 2 : 1;
      for (let c = 0; c < checkpoints.length; c++) {
        const cp = checkpoints[c];
        let hit = false;
        for (let i = 0; i < evalPts.length; i += stride) {
          const ux = (evalPts[i].x - cx) * scale + cx + tx;
          const uy = (evalPts[i].y - cy) * scale + cy + ty;
          const vx = ux - cp.x;
          const vy = uy - cp.y;
          if (vx * vx + vy * vy <= rSq) {
            hit = true;
            break;
          }
        }
        if (hit) {
          covered++;
        } else {
          missed.push(cp);
        }
      }

      const coverage = checkpoints.length ? covered / checkpoints.length : 1;
      return { coverage, precision, outlierRatio, missed, offTrack };
    }

    _emitLiveProgress() {
      if (!this.model) return;
      const evalPts = this._getResampledEvalPoints();
      if (evalPts.length < 4) {
        this.onLiveProgress({ hasInk: false, coverage: 0, precision: 0 });
        return;
      }

      if (this.showGuide) {
        const res = this._scoreTransformed(evalPts, 0, 0, 1, 9, 15, 11);
        this.onLiveProgress({
          hasInk: true,
          coverage: res.coverage,
          precision: res.precision
        });
      } else {
        this.onLiveProgress({
          hasInk: true,
          coverage: null,
          precision: null
        });
      }
    }

    /**
     * Evaluate the current drawing.
     * stage: 'guided' | 'memory'
     */
    evaluate(stage = 'guided') {
      if (!this.model) {
        return { passed: false, reason: 'no-model', message: 'Please select a letter first.' };
      }

      const evalPts = this._getResampledEvalPoints();
      if (evalPts.length < 12) {
        return {
          passed: false,
          reason: 'empty',
          coverage: 0,
          precision: 0,
          message: 'Draw the letter on the pad first!'
        };
      }

      // Reject heavy scribbling (drawing way more ink than the letter path itself)
      const maxAllowedPts = Math.max(180, this.model.checkpoints.length * 14);
      if (evalPts.length > maxAllowedPts) {
        return {
          passed: false,
          reason: 'scribble',
          coverage: 0,
          precision: 0,
          message: 'Too many extra lines! Clear and trace cleanly once.'
        };
      }

      if (stage === 'guided') {
        // Strict guided verification: 9px tol (~16px on 420px canvas), 11px checkpoint radius
        const res = this._scoreTransformed(evalPts, 0, 0, 1, 9, 15, 11);
        const passed =
          res.coverage >= 0.78 &&
          res.precision >= 0.70 &&
          res.outlierRatio <= 0.16;

        if (!passed) {
          this.missedCheckpoints = res.missed;
          this.offTrackPoints = res.offTrack.slice(0, 60);
          this.renderGuide();
        } else {
          this.missedCheckpoints = [];
          this.offTrackPoints = [];
          this.renderGuide();
        }

        let message = '';
        if (passed) {
          message = 'Awesome tracing!';
        } else if (res.outlierRatio > 0.16 || res.precision < 0.70) {
          message = 'Some lines went off the letter (red dots). Stay on the dashed guide!';
        } else {
          message = 'Almost there! Trace the orange dots you missed!';
        }

        return {
          passed,
          coverage: res.coverage,
          precision: res.precision,
          outlierRatio: res.outlierRatio,
          message
        };
      }

      // Stage 2: Memory mode
      // 1) Check bounding box size & aspect sanity so tiny scribbles or flat lines cannot pass
      const uBox = this._computeUserBBox(evalPts);
      const tBox = this.model.bbox;
      const sizeRatioW = uBox.width / tBox.width;
      const sizeRatioH = uBox.height / tBox.height;

      if (uBox.width < 24 && uBox.height < 24) {
        return {
          passed: false,
          reason: 'too-small',
          coverage: 0,
          precision: 0,
          message: 'Too small! Write the letter nice and big in the box.'
        };
      }

      if (
        sizeRatioW < 0.45 ||
        sizeRatioH < 0.45 ||
        sizeRatioW > 1.75 ||
        sizeRatioH > 1.75
      ) {
        return {
          passed: false,
          reason: 'wrong-shape',
          coverage: 0,
          precision: 0,
          message: 'Shape size does not match the letter! Use "Peek" if you need a hint.'
        };
      }

      // 2) Align user drawing center toward target center, plus small local shifts & gentle uniform scale
      const baseDx = tBox.cx - uBox.cx;
      const baseDy = tBox.cy - uBox.cy;

      // Reject drawings written far away in a corner (> 45px off-center in 240x240)
      if (Math.hypot(baseDx, baseDy) > 48) {
        return {
          passed: false,
          reason: 'off-center',
          coverage: 0,
          precision: 0,
          message: 'Write the letter near the center of the pad!'
        };
      }

      // Compute uniform scale estimate clamped to [0.82, 1.18]
      const estScale = Math.max(
        0.82,
        Math.min(1.18, ((tBox.width / uBox.width) + (tBox.height / uBox.height)) / 2)
      );
      const scales = [1.0, estScale];
      const shifts = [-8, 0, 8];

      let best = null;
      let bestScore = -1;

      for (const sc of scales) {
        for (const dy of shifts) {
          for (const dx of shifts) {
            const res = this._scoreTransformed(
              evalPts,
              baseDx + dx,
              baseDy + dy,
              sc,
              11, // tight tolerance (~19px on 420px canvas)
              17, // far outlier threshold
              13  // checkpoint radius
            );
            const score = res.coverage * 0.5 + res.precision * 0.5 - res.outlierRatio * 0.4;
            if (score > bestScore) {
              bestScore = score;
              best = res;
            }
          }
        }
      }

      const passed =
        best.coverage >= 0.72 &&
        best.precision >= 0.66 &&
        best.outlierRatio <= 0.18;

      let message = '';
      if (passed) {
        message = 'Amazing! You remembered it!';
      } else if (best.outlierRatio > 0.18 || best.precision < 0.66) {
        message = 'That does not look like the letter yet. Try again or tap 👀 Peek!';
      } else {
        message = 'Missing part of the letter! Check all strokes and try again.';
      }

      return {
        passed,
        coverage: best.coverage,
        precision: best.precision,
        outlierRatio: best.outlierRatio,
        message
      };
    }
  }

  window.LetterTracer = LetterTracer;
})();
