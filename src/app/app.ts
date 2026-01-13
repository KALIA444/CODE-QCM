// relation entre le back et le frontend//
import { ChangeDetectorRef, Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { AppService, User, Question } from './app.service';
import { Observable } from 'rxjs';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [MatCardModule, CommonModule, MatButtonModule, MatInputModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App {

  current_player_id = 1;
  players$: Observable<User[]> | undefined;
  currentPlayers: User[] = [];
  showCorrectAnswer = false;
  correctAnswerText = '';
  showErrorMessage = false;
  errorMessage = '';
  newPlayerName = '';
  showCreatePlayer = false;

  // Questions data
  questions: Question[] = [];
  currentQuestionIndex = 0;

  // Questions from API
  question = '';
  correct_answer = '';

  constructor(private appService: AppService, private cd: ChangeDetectorRef) { }

  // Helper function to decode HTML entities
  decodeHtml(html: string): string {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
  }

  ngOnInit(): void {
    this.loadUsers();
    this.loadQuestions();
  }

  loadUsers(): void {
    this.players$ = this.appService.getUsers();
    this.appService.getUsers().subscribe(players => {
      this.currentPlayers = players;
    });
  }

  // Load questions from API
  loadQuestions(): void {
    this.appService.getQuestions().subscribe(questions => {
      this.questions = questions;
      if (this.questions.length > 0) {
        this.currentQuestionIndex = 0;
        // Decode HTML entities when displaying the question
        this.question = this.decodeHtml(this.questions[0].question);
        this.correct_answer = this.questions[0].correct_answer;
      }
    });
  }

  // Move to next question
  nextQuestion(): void {
    this.currentQuestionIndex++;

    // If we've reached the end, reload questions (BONUS feature)
    if (this.currentQuestionIndex >= this.questions.length) {
      console.log('End of questions, loading new batch...');
      this.loadQuestions();
    } else {
      // Decode HTML entities when displaying the question
      this.question = this.decodeHtml(this.questions[this.currentQuestionIndex].question);
      this.correct_answer = this.questions[this.currentQuestionIndex].correct_answer;
    }
  }


  deleteUser(userId: number): void {
    this.appService.deleteUser(userId).subscribe(() => {
      this.loadUsers();
      this.cd.detectChanges();
    });
  }

  toggleCreatePlayer(): void {
    this.showCreatePlayer = !this.showCreatePlayer;
    this.newPlayerName = '';
  }

  createPlayer(): void {
    if (!this.newPlayerName.trim()) {
      this.errorMessage = '⚠️ Veuillez entrer un nom de joueur!';
      this.showErrorMessage = true;
      return;
    }

    this.appService.createUser(this.newPlayerName, 0).subscribe(() => {
      this.loadUsers();
      this.newPlayerName = '';
      this.showCreatePlayer = false;
      this.cd.detectChanges();
    });
  }

  setCurrentPlayer(playerId: number): void {
    this.current_player_id = playerId;
    this.cd.detectChanges();
  }

  increasePlayerScore(): void {
    const player = this.currentPlayers.find(p => p.id === this.current_player_id);
    if (player) {
      this.appService.updateScore(this.current_player_id, player.score + 1).subscribe(() => {
        this.appService.getUsers().subscribe(players => {
          this.currentPlayers = players;
          this.players$ = this.appService.getUsers();
          this.cd.detectChanges();
        });
      });
    }
  }

  decreasePlayerScore(): void {
    const player = this.currentPlayers.find(p => p.id === this.current_player_id);
    if (player) {
      this.appService.updateScore(this.current_player_id, player.score - 1).subscribe(() => {
        this.appService.getUsers().subscribe(players => {
          this.currentPlayers = players;
          this.players$ = this.appService.getUsers();
          this.cd.detectChanges();
        });
      });
    }
  }

  // Méthode de réponse
  answer(value: string): void {
    // Vérifier si un joueur est sélectionné
    const player = this.currentPlayers.find(p => p.id === this.current_player_id);
    if (!player) {
      this.showErrorMessage = true;
      this.errorMessage = '⚠️ Veuillez sélectionner un joueur d\'abord!';
      this.showCorrectAnswer = false;
      return;
    }

    this.showErrorMessage = false;

    if (value == this.correct_answer) {
      console.log("Bonne réponse");
      this.correctAnswerText = '✅ Bonne réponse!';
      this.increasePlayerScore();
    } else {
      console.log("Mauvaise réponse");
      this.correctAnswerText = '❌ Mauvaise réponse! La bonne réponse est: ' + (this.correct_answer === 'True' ? 'Vrai' : 'Faux');
      this.decreasePlayerScore();
    }
    this.showCorrectAnswer = true;

    // Move to next question after a short delay
    setTimeout(() => {
      this.showCorrectAnswer = false;
      this.nextQuestion();
      this.cd.detectChanges();
    }, 1500);
  }

}