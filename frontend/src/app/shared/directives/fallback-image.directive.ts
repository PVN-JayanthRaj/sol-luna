import { Directive, ElementRef, HostListener, Input, inject } from '@angular/core';
import { SHARED_ASSETS } from '@shared/assets/shared-assets';

@Directive({
  selector: 'img[appFallbackImage]',
  standalone: true,
})
export class FallbackImageDirective {
  @Input('appFallbackImage') fallbackSrc = SHARED_ASSETS.fallbackCover;

  private readonly el = inject<ElementRef<HTMLImageElement>>(ElementRef);
  private usedFallback = false;

  @HostListener('error')
  onError(): void {
    if (this.usedFallback) {
      return;
    }
    this.usedFallback = true;
    this.el.nativeElement.src = this.fallbackSrc || SHARED_ASSETS.fallbackCover;
  }
}
