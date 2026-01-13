// apelle le back//

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, Observable, BehaviorSubject } from 'rxjs';
import { tap, switchMap } from 'rxjs/operators';

export interface User {
    id: number;
    name: string;
    score: number;
}

export interface Question {
    question: string;
    correct_answer: string;
}

@Injectable({ providedIn: 'root' })
export class AppService {

    // Définition de l'adresse des API Back 
    private apiUrl = 'http://localhost:3000/api';
    private usersSubject = new BehaviorSubject<User[]>([]);
    public users$ = this.usersSubject.asObservable();

    // Initiation de la connexion Front-Back
    constructor(private http: HttpClient) { }

    // Consommation de l'API de récupération des utilisateurs du Back
    getUsers(): Observable<User[]> {
        return this.http.get<User[]>(`${this.apiUrl}/users`).pipe(
            tap(users => this.usersSubject.next(users))
        );
    }

    deleteUser(userId: number): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/users/${userId}`).pipe(
            tap(() => this.reloadUsers())
        );
    }

    createUser(name: string, score: number): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/users`, { name, score }).pipe(
            tap(() => this.reloadUsers())
        );
    }

    updateScore(userId: number, newScore: number): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/score/${userId}/${newScore}`, null).pipe(
            tap(() => {
                this.getUsers().subscribe(users => this.usersSubject.next(users));
            })
        );
    }

    private reloadUsers(): void {
        this.getUsers().subscribe();
    }

    // Get questions from backend API
    getQuestions(): Observable<Question[]> {
        return this.http.get<Question[]>(`${this.apiUrl}/questions`);
    }

}