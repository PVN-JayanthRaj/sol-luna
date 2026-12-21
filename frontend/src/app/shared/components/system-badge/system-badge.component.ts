import { Component, Input } from '@angular/core';
import { SHARED_ASSETS } from '@shared/assets/shared-assets';
import { SYSTEM_LABELS, SystemType } from '@shared/models';

@Component({
  selector: 'app-system-badge',
  standalone: true,
  template: `
    <span class="badge" [class]="'badge badge--' + system.toLowerCase()">
      <img [src]="iconSrc" alt="" width="12" height="12" class="badge__icon" aria-hidden="true" />
      <span>{{ compact ? shortLabel : label }}</span>
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.22rem 0.6rem;
      border-radius: 999px;
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      line-height: 1.1;
      white-space: nowrap;
      border: 1px solid transparent;
    }
    .badge__icon {
      width: 12px;
      height: 12px;
      display: block;
    }
    .badge--vedic {
      background: #efe5cf;
      color: #4d3f22;
      border-color: #d6c39f;
    }
    .badge--western {
      background: #f1e3df;
      color: #6b3d35;
      border-color: #d6b6ad;
    }
    .badge--both {
      background: #e5eadc;
      color: #2d4030;
      border-color: #bcc5ae;
    }
  `],
})
export class SystemBadgeComponent {
  @Input({ required: true }) system: SystemType = 'BOTH';
  @Input() compact = false;

  get label(): string {
    return SYSTEM_LABELS[this.system] ?? this.system;
  }

  get shortLabel(): string {
    if (this.system === 'BOTH') return 'Comparative';
    if (this.system === 'VEDIC') return 'Vedic';
    return 'Western';
  }

  get iconSrc(): string {
    if (this.system === 'VEDIC') return SHARED_ASSETS.vedicIcon;
    if (this.system === 'WESTERN') return SHARED_ASSETS.westernIcon;
    return SHARED_ASSETS.bridgeIcon;
  }
}
