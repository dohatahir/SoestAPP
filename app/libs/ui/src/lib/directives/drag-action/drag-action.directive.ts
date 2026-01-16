import { Directive, ElementRef, HostListener, inject, output, signal } from '@angular/core';

export type Vector2D = { x: number; y: number };
export type DragEndEvent = { distance: number; start: Vector2D; end: Vector2D };

@Directive({
  selector: '[libOnDrag]',
  standalone: true,
})
export class LibOnDragDirective {
  private readonly host = inject(ElementRef<HTMLElement>);

  private readonly isPointerDown = signal<boolean>(false);
  private readonly wasDragged = signal<boolean>(false);
  private readonly dragStartPosition = signal<Vector2D>({ x: 0, y: 0 });
  private readonly dragDistance = signal<number>(0);

  readonly dragStart = output<void>();
  readonly dragging = output<void>();
  readonly dragEnd = output<DragEndEvent>();

  @HostListener('pointerdown', ['$event'])
  onPointerDown({ clientX: x, clientY: y }: PointerEvent) {
    this.isPointerDown.set(true);
    this.dragStartPosition.set({ x, y });
    this.dragDistance.set(0);
  }

  @HostListener('pointermove', ['$event'])
  onPointerMove({ clientX: x, clientY: y }: PointerEvent) {
    if (this.isPointerDown()) {
      if (!this.wasDragged()) {
        this.dragStartPosition.set({ x, y });
        this.dragStart.emit();
      }
      this.wasDragged.set(true);
      this.dragging.emit();

      this.setDistance({ x, y });
    }
  }

  @HostListener('pointerup')
  @HostListener('pointercancel')
  onPointerUp() {
    if (this.isPointerDown() && this.wasDragged()) {
      this.dragEnd.emit(this.dragEndEvent);
      this.reset();
    }
  }

  private setDistance({ x: x2, y: y2 }: Vector2D) {
    const { x: x1, y: y1 } = this.dragStartPosition();
    const distance = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    this.dragDistance.set(distance);
  }

  private get dragEndEvent(): DragEndEvent {
    const { left: x, top: y } = this.host.nativeElement.getBoundingClientRect();
    return {
      distance: this.dragDistance(),
      start: this.dragStartPosition(),
      end: { x, y },
    };
  }

  private reset() {
    this.isPointerDown.set(false);
    this.wasDragged.set(false);

    this.dragStartPosition.set({ x: 0, y: 0 });
    this.dragDistance.set(0);
  }
}
