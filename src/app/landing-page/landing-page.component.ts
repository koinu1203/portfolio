import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { IDS } from './common/constants';
import { Languages } from './common/enums';
import { IProyect } from './common/interfaces';
import { DataService } from './common/services/data.service';

@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss'],
})
export class LandingPageComponent implements OnInit, OnDestroy {
  DATA: any;
  skills:any = [];
  projects:Array<IProyect> = [];
  idList:Array<any> = [];
  idSelected:string = '';
  currentLanguage: Languages = Languages.ENGLISH;
  availableLanguages = [
    { code: Languages.ENGLISH, label: 'EN' },
    { code: Languages.SPANISH, label: 'ES' },
    { code: Languages.GERMAN, label: 'DE' },
    { code: Languages.JAPANESE, label: 'JP' },
  ];
  private readonly languageStorageKey = 'portfolio-language';
  private unsubscribe$: Subject<void> = new Subject();
  constructor(
    private dataService: DataService,
    private router:Router
    ) {}
  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  ngOnInit(): void {
    this.router.navigate(['']);
    const savedLanguage = localStorage.getItem(this.languageStorageKey) as Languages;
    this.currentLanguage = Object.values(Languages).includes(savedLanguage)
      ? savedLanguage
      : Languages.ENGLISH;
    this.loadConfig(this.currentLanguage);
    const sections = document.querySelectorAll('section');

    window.addEventListener('scroll', () => {
      let currentSectionId = '';
      sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= 100 && rect.bottom >= 0) {
          currentSectionId = section.id;
          this.idSelected=section.id;
        }
      });

    });
  }
  switchLanguage(language: Languages): void {
    if (language === this.currentLanguage) return;
    this.currentLanguage = language;
    localStorage.setItem(this.languageStorageKey, language);
    this.loadConfig(language);
  }

  loadConfig(language: Languages = this.currentLanguage) {
    this.dataService
      .getConfig(language)
      .pipe(
        takeUntil(this.unsubscribe$)
      )
      .subscribe((val:any) => {
        this.DATA = val;
        this.idList = [];
        IDS.forEach((val)=>{
          try{
            const element = document.getElementById(val);
            this.idList.push(element);
          }catch(e){
            console.error(e);
          }
        })
        this.skills = val['skills'];
        this.projects = val['projects'];
      });
  }

  private isInViewport(el:any) {
    const rect = el.getBoundingClientRect();
    return (
        (rect.top >= 0 &&rect.bottom <= (window.innerHeight || document.documentElement.clientHeight))
        // rect.left >= 0 &&
        || (rect.top <= 0  && rect.bottom >= (window.innerHeight || document.documentElement.clientHeight))
        // rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
  }
  @HostListener('window:scroll',['event'])
  onScroll(event:any){
    
  }
}
