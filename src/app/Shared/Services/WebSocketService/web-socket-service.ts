import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WebSocketService {
  socket!: WebSocket;
  subject!: Subject<any>;
  constructor() {}

  Connect(userId: number) {
    return this.CreateConnection(
      `ws://34.166.85.79/30051?role=client&userId=${userId}`
    );
  }

  CreateConnection(url: string): Subject<any> {
    if (!this.subject) {
      this.subject = this.create(url);
      console.log('Successfully connected: ' + url);
    }

    return this.subject;
  }
  create(url: string): Subject<any> {
    this.socket = new WebSocket(url);
    const observ = new Observable<any>((subscriber) => {
      this.socket.onmessage = (event) => subscriber.next(event.data);
      this.socket.onerror = (error) => subscriber.error(error);
      this.socket.onclose = (event) => subscriber.complete();
      return () => this.socket.close();
    });

    const observer = {
      next: (data: object) => {
        if (this.socket.readyState === WebSocket.OPEN) {
          this.socket.send(JSON.stringify(data));
        }
      },
    };

    return Subject.create(observer, observ);
  }
  disconnect() {
    if (this.socket) {
      this.socket.close();
    }
  }
}
