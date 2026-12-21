import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'readingTime',
  standalone: true,
})
export class ReadingTimePipe implements PipeTransform {
  transform(htmlOrText: string | null | undefined, wordsPerMinute = 200): string {
    if (!htmlOrText) {
      return '1 min read';
    }
    const plain = htmlOrText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!plain) {
      return '1 min read';
    }
    const words = plain.split(' ').length;
    const minutes = Math.max(1, Math.ceil(words / wordsPerMinute));
    return `${minutes} min read`;
  }
}
