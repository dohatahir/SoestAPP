import {
  AfterViewInit,
  ContentChildren,
  Directive,
  ElementRef,
  inject,
  Injectable,
  Input,
  QueryList,
  signal,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { iosTransitionAnimation, TransitionOptions } from '@ionic/angular';
import { Animation, createAnimation } from '@ionic/angular/standalone';

@Directive({
  selector: '[libTransitionName]',
})
export class ViewTransitionChildDirective {
  @Input({ required: true }) libTransitionName!: string;
  public readonly elementReference: ElementRef = inject(ElementRef);
}

@Directive({
  selector: '[libViewTransition]',
})
export class ViewTransitionDirective implements AfterViewInit {
  @Input({ alias: 'libViewTransition', required: true })
  config!: ViewTransitionDirectiveConfiguration;
  @ContentChildren(ViewTransitionChildDirective, { descendants: true })
  transitionChildren?: QueryList<ViewTransitionChildDirective>;

  private readonly elementReference: ElementRef = inject(ElementRef);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly viewTransitionService: ViewTransitionService = inject(ViewTransitionService);

  ngAfterViewInit(): void {
    this.modifyViewTransitionContainer();
    this.modifyViewTransitionChildren();
  }

  private modifyViewTransitionContainer() {
    if (this.config.useActiveRoute) {
      this.config.transitionId = `${this.activatedRoute?.snapshot?.url?.slice(-1)?.[0] || ''}`;
    }
    if (this.config.transitionId) {
      const normalizeName = (name: string) => btoa(name).replaceAll('=', '-');
      this.config.transitionId = normalizeName(this.config.transitionId);
      this.handleInitialTransition();
    } else if (this.viewTransitionService.currentID()) {
      this.handleTargetTransition();
    } else {
      console.warn(
        '⏸️ No libViewTransition provided or estimated and no current ViewTransition ID available. View Transition will not work.',
      );
    }
  }

  private handleInitialTransition() {
    if (this.config.single) {
      this.setInitialTriggers();
    } else {
      this.elementReference.nativeElement.addEventListener('pointerdown', () =>
        this.setInitialTriggers(),
      );
    }
  }

  private setInitialTriggers() {
    const id = this.viewTransitionService.currentID() || this.config.transitionId;
    document.body.dataset['activeViewTransitionId'] = id;
  }

  private handleTargetTransition() {
    this.config.transitionId = this.viewTransitionService.currentID();
    this.viewTransitionService.currentID.set(undefined);
  }

  private modifyViewTransitionChildren() {
    this.transitionChildren?.forEach((transitionChild) => {
      const normalizeName = (name: string) => btoa(name).replaceAll('=', '-');

      const child = transitionChild.elementReference.nativeElement;
      const name = normalizeName(transitionChild.libTransitionName);
      const id = this.config.transitionId;

      child.dataset['viewTransitionName'] = name + id;
      child.dataset['viewTransitionId'] = id;

      child.classList.add('view-transition-' + id);
      child.style.viewTransitionClass = transitionChild.libTransitionName;
    });
  }
}

export function viewTransitionAnimationStrategy(
  baseElement: HTMLElement,
  transitionOptions: TransitionOptions,
): Animation {
  if (transitionOptions.enteringEl && transitionOptions.leavingEl) {
    return viewTransitionFillAnimation(transitionOptions as SafeTransitionOptions);
  } else {
    return iosTransitionAnimation(baseElement, transitionOptions);
  }
}

interface SafeTransitionOptions extends TransitionOptions {
  leavingEl: HTMLElement;
}

function viewTransitionFillAnimation(transitionOptions: SafeTransitionOptions): Animation {
  const { leavingEl, enteringEl }: { leavingEl: HTMLElement | undefined; enteringEl: HTMLElement } =
    transitionOptions;
  const animationElements: AnimationElements = resolveAnimationElements(transitionOptions);

  const animation = createAnimation();

  if (leavingEl) {
    animation
      .addElement(leavingEl)
      .fromTo('rotate', '0deg', '0deg')
      .duration(animationElements.duration)

      .addElement(enteringEl)
      .fromTo('rotate', '0deg', '0deg')
      .duration(animationElements.duration)

      .beforeAddWrite(() => {
        performTransition(animationElements);
      });
  }
  return animation;
}

function performTransition({
  enteringEl,
  leavingEl,
  leavingAnimationObjects,
  targetAnimationObjects,
}: AnimationElements) {
  document.body.classList.add('animating');

  leavingAnimationObjects.forEach((el) => {
    if (el.dataset['viewTransitionId'] === document.body.dataset['activeViewTransitionId']) {
      el.style.viewTransitionName = el.dataset['viewTransitionName'] || 'none';
    } else {
      el.style.viewTransitionName = 'none';
    }
  });

  leavingEl.style.display = 'block';
  enteringEl.style.display = 'none';

  void document
    .startViewTransition(() => {
      leavingEl.style.display = 'none';
      enteringEl.style.display = 'block';
      leavingAnimationObjects.forEach((el) => {
        el.style.viewTransitionName = 'none';
      });
      targetAnimationObjects.forEach((el) => {
        el.style.viewTransitionName = el.dataset['viewTransitionName'] || 'none';
      });
    })
    .finished.then(() => {
      leavingAnimationObjects.forEach((el) => (el.style.viewTransitionName = 'none'));
      targetAnimationObjects.forEach((el) => (el.style.viewTransitionName = 'none'));
      document.body.classList.remove('animating');
    });
}

type AnimationElements = {
  leavingEl: HTMLElement;
  enteringEl: HTMLElement;
  leavingAnimationObjects: NodeListOf<HTMLElement>;
  targetAnimationObjects: NodeListOf<HTMLElement>;
  duration: number;
  transitionOptions: SafeTransitionOptions;
  currentID?: string;
};

function resolveAnimationElements(transitionOptions: SafeTransitionOptions): AnimationElements {
  const { leavingEl, enteringEl }: { leavingEl: HTMLElement | undefined; enteringEl: HTMLElement } =
    transitionOptions;

  if (leavingEl === undefined || enteringEl === undefined) {
    throw new Error('Missing Animation Elements');
  }

  const leavingAnimationObjects: NodeListOf<HTMLElement> = resolveLeavingAnimationObject(leavingEl);
  const targetAnimationObjects: NodeListOf<HTMLElement> = resolveTargetAnimationObject(enteringEl);

  const duration: number = resolveTransitionDuration();

  return {
    leavingEl,
    enteringEl,
    leavingAnimationObjects,
    targetAnimationObjects,
    duration,
    transitionOptions,
  };
}

function resolveLeavingAnimationObject(leavingEl: HTMLElement): NodeListOf<HTMLElement> {
  const currentId = document.body.dataset['activeViewTransitionId'];
  return leavingEl.querySelectorAll<HTMLElement>(`[class*="view-transition-${currentId}"]`);
}

function resolveTargetAnimationObject(enteringEl: HTMLElement): NodeListOf<HTMLElement> {
  const currentId = document.body.dataset['activeViewTransitionId'];
  return enteringEl.querySelectorAll<HTMLElement>(`[class*="view-transition-${currentId}"]`);
}

function resolveTransitionDuration(): number {
  const duration: number = Number.parseInt(
    globalThis.getComputedStyle(document.body).getPropertyValue('--view-transition-duration-ms'),
  );
  if (Number.isNaN(duration)) {
    return 666;
  } else {
    return duration;
  }
}

@Injectable({
  providedIn: 'root',
})
export class ViewTransitionService {
  currentID = signal<string | undefined>(undefined);
}

export type ViewTransitionDirectiveConfiguration = {
  transitionId?: string;
  useActiveRoute?: boolean;
  single?: boolean;
};
