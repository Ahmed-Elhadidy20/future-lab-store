import { Directive, ElementRef, OnDestroy, OnInit, inject } from '@angular/core';

/** Fades/slides an element in when it scrolls into view. */
@Directive({ selector: '[appReveal]' })
export class RevealDirective implements OnInit, OnDestroy {
  private el = inject(ElementRef<HTMLElement>);
  private io?: IntersectionObserver;
  ngOnInit() {
    const node = this.el.nativeElement as HTMLElement;
    node.classList.add('reveal');
    if (typeof IntersectionObserver === 'undefined') { node.classList.add('in'); return; }
    this.io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { node.classList.add('in'); this.io?.disconnect(); } }),
      { threshold: 0.08 },
    );
    this.io.observe(node);
  }
  ngOnDestroy() { this.io?.disconnect(); }
}
