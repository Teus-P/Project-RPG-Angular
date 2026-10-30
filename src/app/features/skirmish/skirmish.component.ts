import {AfterViewInit, Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {TextResourceService} from "../../core/services/text-resource-service/text-resource.service";

/** Space left under the panes so they do not touch the bottom edge of the window. */
const BOTTOM_GAP = 16;

@Component({
    selector: 'app-skirmish',
    templateUrl: './skirmish.component.html',
    styleUrls: ['./skirmish.component.css'],
    standalone: false
})
export class SkirmishComponent implements OnInit, AfterViewInit, OnDestroy {

  text = TextResourceService

  @ViewChild('layout', {static: true}) private layout!: ElementRef<HTMLElement>

  private pageObserver?: ResizeObserver

  constructor() { }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    this.fitToWindow()
    // the header changes height while fonts and data load, so one measurement at start is not enough
    document.fonts?.ready.then(() => this.fitToWindow())
    this.pageObserver = new ResizeObserver(() => this.fitToWindow())
    this.pageObserver.observe(document.documentElement)
  }

  ngOnDestroy(): void {
    this.pageObserver?.disconnect()
  }

  /** The panes fill the window from where they start (below the header) to the bottom edge. */
  @HostListener('window:resize')
  fitToWindow(): void {
    const element = this.layout.nativeElement
    const top = element.getBoundingClientRect().top + window.scrollY
    element.style.height = `${Math.max(window.innerHeight - top - BOTTOM_GAP, 0)}px`
  }

}
