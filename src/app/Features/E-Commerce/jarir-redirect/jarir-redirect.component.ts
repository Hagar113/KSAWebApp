import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-jarir-redirect',
  imports: [],
  templateUrl: './jarir-redirect.component.html',
  styleUrl: './jarir-redirect.component.css',
})
export class JarirRedirectComponent implements OnInit {
  ngOnInit(): void {
    setTimeout(() => {
      location.replace('http://172.21.40.30:6060');
    }, 4000);
  }
}
