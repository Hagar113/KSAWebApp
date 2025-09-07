import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class RegisterDataService {
  private registerData: any = {};

  setRegisterData(data: any) {
    this.registerData = data;
  }

  getRegisterData() {
    return this.registerData;
  }

  clearRegisterData() {
    this.registerData = {};
  }
}
