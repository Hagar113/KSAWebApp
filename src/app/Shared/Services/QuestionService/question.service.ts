import { Injectable } from '@angular/core';
import {Observable, of} from 'rxjs';
import {Question, QuestionResponse} from '../../Models/question';
import {ApiResponse} from '../../Models/api-response';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../Environment/environment';
import {OtpData} from '../../Models/otp-data';

@Injectable({
  providedIn: 'root'
})
export class QuestionService {
  baseUrl = environment.auth;
  constructor(private http: HttpClient) { }
  getQuestions(): Observable<QuestionResponse> {
    //return of(this.questionsList); // simulate API
    return this.http.get<QuestionResponse>(
      `${this.baseUrl}/Questions/GetPersonalQuestions`
    );
  }
  submitAnswers(data: any): Observable<ApiResponse<any>> {
    console.log("Submitting answers", data);
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/Questions/SaveCustomerAnswers`,data
    );
  }
}
