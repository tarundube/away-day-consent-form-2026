import { useCallback, useEffect, type RefObject } from 'react';

const SIGNATURE_STROKE = '#1a1a2e';
const SIGNATURE_STROKE_WIDTH = 2.5;

const CONTEXT_OPTIONS: CanvasRenderingContext2DSettings = { willReadFrequently: true };

/**
 * Freehand drawing on a signature canvas with mouse and touch, plus the two
 * operations the form needs: clear it and tell whether anything was drawn.
 */
export function useSignaturePad(canvasRef: RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const context = canvas.getContext('2d', CONTEXT_OPTIONS);
    if (!context) {
      return;
    }

    context.strokeStyle = SIGNATURE_STROKE;
    context.lineWidth = SIGNATURE_STROKE_WIDTH;
    context.lineCap = 'round';
    context.lineJoin = 'round';

    const pointFromViewport = (clientX: number, clientY: number) => {
      const bounds = canvas.getBoundingClientRect();
      const scaleX = canvas.width / bounds.width;
      const scaleY = canvas.height / bounds.height;
      return {
        x: (clientX - bounds.left) * scaleX,
        y: (clientY - bounds.top) * scaleY,
      };
    };

    let drawing = false;

    const startStroke = (clientX: number, clientY: number) => {
      drawing = true;
      const point = pointFromViewport(clientX, clientY);
      context.beginPath();
      context.moveTo(point.x, point.y);
    };

    const continueStroke = (clientX: number, clientY: number) => {
      if (!drawing) {
        return;
      }
      const point = pointFromViewport(clientX, clientY);
      context.lineTo(point.x, point.y);
      context.stroke();
    };

    const stopStroke = () => {
      drawing = false;
    };

    const handleMouseDown = (event: MouseEvent) => {
      startStroke(event.clientX, event.clientY);
    };
    const handleMouseMove = (event: MouseEvent) => {
      continueStroke(event.clientX, event.clientY);
    };
    const handleTouchStart = (event: TouchEvent) => {
      event.preventDefault();
      const touch = event.touches[0];
      startStroke(touch.clientX, touch.clientY);
    };
    const handleTouchMove = (event: TouchEvent) => {
      event.preventDefault();
      const touch = event.touches[0];
      continueStroke(touch.clientX, touch.clientY);
    };
    const handleTouchEnd = () => {
      stopStroke();
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', stopStroke);
    canvas.addEventListener('mouseleave', stopStroke);
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd);

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseup', stopStroke);
      canvas.removeEventListener('mouseleave', stopStroke);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
    };
  }, [canvasRef]);

  const clear = useCallback(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', CONTEXT_OPTIONS);
    if (!canvas || !context) {
      return;
    }
    context.clearRect(0, 0, canvas.width, canvas.height);
  }, [canvasRef]);

  const isBlank = useCallback(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', CONTEXT_OPTIONS);
    if (!canvas || !context) {
      return true;
    }
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    return !data.some((value) => value !== 0);
  }, [canvasRef]);

  return { clear, isBlank };
}
