/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable } from '@angular/core';
import { IonNav } from '@ionic/angular/standalone';

@Injectable()
export class NavService {
  private ionNav?: IonNav;

  attachIonNav(nav: IonNav) {
    this.ionNav = nav;
  }

  async setRoot(page: any, params?: any, opts?: any) {
    if (!this.ionNav) return;
    await this.ionNav.setRoot(page, params, opts);
  }

  async pushPage(page: any, params?: any, opts?: any) {
    if (!this.ionNav) return;
    await this.ionNav.push(page, params, opts);
  }

  async popPage(opts?: any) {
    if (!this.ionNav) return;
    await this.ionNav.pop(opts);
  }

  async canGoBack(): Promise<boolean> {
    if (!this.ionNav) return false;

    const anyNav = this.ionNav as any;
    if (typeof anyNav.canGoBack === 'function') {
      return await anyNav.canGoBack();
    }

    if (typeof anyNav.getLength === 'function') {
      try {
        const len = await anyNav.getLength();
        return Number(len) > 1;
      } catch {
        return false;
      }
    }

    return false;
  }

  async popToRoot(opts?: any) {
    if (!this.ionNav) return;
    await this.ionNav.popToRoot(opts);
  }
}
