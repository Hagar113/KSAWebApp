import { Injectable } from '@angular/core';
import {Observable, of} from 'rxjs';
import {Question} from '../../Models/question';

@Injectable({
  providedIn: 'root'
})
export class QuestionService {
  questionsList:Question[] = [
    {
      "questionId": 1,
      "text": "الحالة الاجتماعية",
      "type": "Dropdown",
      "typeID": 2,
      "hint": "اختر حالتك الاجتماعية",
      "errorMessage": "الرجاء اختيار الحالة الاجتماعية",
      "inputType": 2,
      "questionCategory": "البيانات الشخصية",
      "questionCategoryID": 1,
      "isRequired": true,
      "displayOrder": 1,
      "options": [
        {
          "optionId": 1,
          "text": "أعزب",
          "value": "1",
          "displayOrder": 1
        },
        {
          "optionId": 2,
          "text": "متزوج",
          "value": "2",
          "displayOrder": 2
        },
        {
          "optionId": 3,
          "text": "مطلق",
          "value": "3",
          "displayOrder": 3
        },
        {
          "optionId": 4,
          "text": "أرمل",
          "value": "4",
          "displayOrder": 4
        }
      ]
    },
    {
      "questionId": 2,
      "text": "نوع الوظيفة",
      "type": "Dropdown",
      "typeID": 2,
      "hint": "اختر نوع الوظيفة",
      "errorMessage": "الرجاء اختيار نوع الوظيفة",
      "inputType": 2,
      "questionCategory": "البيانات الشخصية",
      "questionCategoryID": 1,
      "isRequired": true,
      "displayOrder": 2,
      "options": [
        {
          "optionId": 5,
          "text": "موظف حكومي",
          "value": "1",
          "displayOrder": 1
        },
        {
          "optionId": 6,
          "text": "موظف قطاع خاص",
          "value": "2",
          "displayOrder": 2
        },
        {
          "optionId": 7,
          "text": "أعمال حرة",
          "value": "3",
          "displayOrder": 3
        },
        {
          "optionId": 8,
          "text": "طالب",
          "value": "4",
          "displayOrder": 4
        }
      ]
    },
    {
      "questionId": 3,
      "text": "هل أنت معارض سياسيا ؟",
      "type": "Checkbox",
      "typeID": 3,
      "hint": "اختر نعم أو لا",
      "errorMessage": "الرجاء الإجابة على هذا السؤال",
      "inputType": 3,
      "questionCategory": "البيانات الشخصية",
      "questionCategoryID": 1,
      "isRequired": false,
      "displayOrder": 3,
      "options": [
        {
          "optionId": 9,
          "text": "نعم",
          "value": "1",
          "displayOrder": 1
        },
        {
          "optionId": 10,
          "text": "لا",
          "value": "0",
          "displayOrder": 2
        }
      ]
    },
    {
      "questionId": 4,
      "text": "طبيعة السكن",
      "type": "Dropdown",
      "typeID": 2,
      "hint": "اختر طبيعة السكن",
      "errorMessage": "الرجاء اختيار طبيعة السكن",
      "inputType": 2,
      "questionCategory": "البيانات الشخصية",
      "questionCategoryID": 1,
      "isRequired": true,
      "displayOrder": 4,
      "options": [
        {
          "optionId": 11,
          "text": "ملك",
          "value": "1",
          "displayOrder": 1
        },
        {
          "optionId": 12,
          "text": "إيجار",
          "value": "2",
          "displayOrder": 2
        }
      ]
    },
    {
      "questionId": 5,
      "text": "نوع السكن",
      "type": "Dropdown",
      "typeID": 2,
      "hint": "اختر نوع السكن",
      "errorMessage": "الرجاء اختيار نوع السكن",
      "inputType": 2,
      "questionCategory": "البيانات الشخصية",
      "questionCategoryID": 1,
      "isRequired": true,
      "displayOrder": 5,
      "options": [
        {
          "optionId": 13,
          "text": "شقة",
          "value": "1",
          "displayOrder": 1
        },
        {
          "optionId": 14,
          "text": "فيلا",
          "value": "2",
          "displayOrder": 2
        },
        {
          "optionId": 15,
          "text": "بيت شعبي",
          "value": "3",
          "displayOrder": 3
        }
      ]
    },
    {
      "questionId": 6,
      "text": "عدد المعالين",
      "type": "Text",
      "typeID": 1,
      "hint": "أدخل عدد المعالين",
      "errorMessage": "الرجاء إدخال عدد صحيح",
      "inputType": 1,
      "questionCategory": "البيانات الشخصية",
      "questionCategoryID": 1,
      "isRequired": false,
      "displayOrder": 6,
      "options": []
    },
    {
      "questionId": 7,
      "text": "التحويلات الشهرية الخارجية إلى المعالين",
      "type": "Text",
      "typeID": 1,
      "hint": "ريال سعودي",
      "errorMessage": "الرجاء إدخال مبلغ صحيح",
      "inputType": 4,
      "questionCategory": "البيانات الشخصية",
      "questionCategoryID": 1,
      "isRequired": false,
      "displayOrder": 7,
      "options": []
    },
    {
      "questionId": 8,
      "text": "الراتب الشهري",
      "type": "Text",
      "typeID": 1,
      "hint": "ريال سعودي",
      "errorMessage": "الرجاء إدخال مبلغ صحيح",
      "inputType": 4,
      "questionCategory": "المصاريف الشهرية",
      "questionCategoryID": 2,
      "isRequired": true,
      "displayOrder": 8,
      "options": []
    },
    {
      "questionId": 9,
      "text": "نفقات الطعام والشراب",
      "type": "Text",
      "typeID": 1,
      "hint": "ريال سعودي",
      "errorMessage": "الرجاء إدخال مبلغ صحيح",
      "inputType": 4,
      "questionCategory": "المصاريف الشهرية",
      "questionCategoryID": 2,
      "isRequired": false,
      "displayOrder": 9,
      "options": []
    },
    {
      "questionId": 10,
      "text": "مصاريف النقل",
      "type": "Text",
      "typeID": 1,
      "hint": "ريال سعودي",
      "errorMessage": "الرجاء إدخال مبلغ صحيح",
      "inputType": 4,
      "questionCategory": "المصاريف الشهرية",
      "questionCategoryID": 2,
      "isRequired": false,
      "displayOrder": 10,
      "options": []
    },
    {
      "questionId": 11,
      "text": "فواتير الخدمات العامة",
      "type": "Text",
      "typeID": 1,
      "hint": "ريال سعودي",
      "errorMessage": "الرجاء إدخال مبلغ صحيح",
      "inputType": 4,
      "questionCategory": "المصاريف الشهرية",
      "questionCategoryID": 2,
      "isRequired": false,
      "displayOrder": 11,
      "options": []
    },
    {
      "questionId": 12,
      "text": "مصاريف المستلزمات التعليمية",
      "type": "Text",
      "typeID": 1,
      "hint": "شاملة رسوم المدارس الخاصة",
      "errorMessage": "الرجاء إدخال مبلغ صحيح",
      "inputType": 4,
      "questionCategory": "المصاريف الشهرية",
      "questionCategoryID": 2,
      "isRequired": false,
      "displayOrder": 12,
      "options": []
    },
    {
      "questionId": 13,
      "text": "رواتب العمالة",
      "type": "Text",
      "typeID": 1,
      "hint": "ريال سعودي",
      "errorMessage": "الرجاء إدخال مبلغ صحيح",
      "inputType": 4,
      "questionCategory": "المصاريف الشهرية",
      "questionCategoryID": 2,
      "isRequired": false,
      "displayOrder": 13,
      "options": []
    },
    {
      "questionId": 14,
      "text": "مصاريف الرعاية الصحية",
      "type": "Text",
      "typeID": 1,
      "hint": "ريال سعودي",
      "errorMessage": "الرجاء إدخال مبلغ صحيح",
      "inputType": 4,
      "questionCategory": "المصاريف الشهرية",
      "questionCategoryID": 2,
      "isRequired": false,
      "displayOrder": 14,
      "options": []
    },
    {
      "questionId": 15,
      "text": "مصاريف ترفيهية متنوعة",
      "type": "Text",
      "typeID": 1,
      "hint": "ريال سعودي",
      "errorMessage": "الرجاء إدخال مبلغ صحيح",
      "inputType": 4,
      "questionCategory": "المصاريف الشهرية",
      "questionCategoryID": 2,
      "isRequired": false,
      "displayOrder": 15,
      "options": []
    },
    {
      "questionId": 16,
      "text": "رسوم المرافقين الحكومية",
      "type": "Text",
      "typeID": 1,
      "hint": "ريال سعودي",
      "errorMessage": "الرجاء إدخال مبلغ صحيح",
      "inputType": 4,
      "questionCategory": "المصاريف الشهرية",
      "questionCategoryID": 2,
      "isRequired": false,
      "displayOrder": 16,
      "options": []
    },
    {
      "questionId": 17,
      "text": "التحويلات الشهرية الخارجية إلى المعالين",
      "type": "Text",
      "typeID": 1,
      "hint": "ريال سعودي",
      "errorMessage": "الرجاء إدخال مبلغ صحيح",
      "inputType": 4,
      "questionCategory": "المصاريف الشهرية",
      "questionCategoryID": 2,
      "isRequired": false,
      "displayOrder": 17,
      "options": []
    }
  ]
  constructor() { }
  getQuestions(): Observable<Question[]> {
    return of(this.questionsList); // simulate API
  }
  submitAnswers(data: any): Observable<any> {
    console.log("Submitting answers", data);
    return of({ success: true });
  }
}
