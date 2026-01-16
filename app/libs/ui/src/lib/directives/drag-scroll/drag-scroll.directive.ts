import { Directive, ElementRef, HostListener, inject } from '@angular/core';

@Directive({
  selector: '[libDragScroll]',
  standalone: true,
})
export class DragScrollDirective {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly el: HTMLElement = this.host.nativeElement;

  private dragging = false;
  private pointerDown = false;
  private startX = 0;
  private startLeft = 0;
  private moved = false;
  private readonly DRAG_THRESHOLD = 5;

  @HostListener('pointerdown', ['$event'])
  onPointerDown(e: PointerEvent) {
    if (e.button !== 0) return;
    if (this.el.scrollWidth <= this.el.clientWidth) return;

    this.pointerDown = true;
    this.startX = e.clientX;
    this.startLeft = this.el.scrollLeft;

    this.el.classList.add('dragging');
  }

  @HostListener('pointermove', ['$event'])
  onPointerMove(e: PointerEvent) {
    if (!this.pointerDown) return;
    const dx = e.clientX - this.startX;

    if (!this.dragging && Math.abs(dx) > this.DRAG_THRESHOLD) {
      this.dragging = true;
      this.moved = true;
      this.el.setPointerCapture?.(e.pointerId);
    }

    if (this.dragging) {
      e.preventDefault();
      this.el.scrollLeft = this.startLeft - dx;
    }
  }

  @HostListener('pointerup', ['$event'])
  @HostListener('pointercancel', ['$event'])
  onPointerUp(e: PointerEvent) {
    if (!this.pointerDown) return;
    this.pointerDown = false;

    try {
      this.el.releasePointerCapture?.(e.pointerId);
    } catch (err) {
      console.error('Error when releasing pointer capture: ', err);
    }

    if (this.dragging) {
      this.dragging = false;
      this.el.classList.remove('dragging');

      if (this.moved) {
        const swallow = (ev: Event) => {
          ev.stopPropagation();
          ev.preventDefault();
          this.el.removeEventListener('click', swallow, true);
        };
        this.el.addEventListener('click', swallow, true);
        setTimeout(() => this.el.removeEventListener('click', swallow, true));
      }
    } else {
      this.el.classList.remove('dragging');
    }

    this.moved = false;
  }

  @HostListener('wheel', ['$event'])
  onWheel(e: WheelEvent) {
    if (this.el.scrollWidth <= this.el.clientWidth) return;
    if (!e.shiftKey) {
      this.el.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  }
}
