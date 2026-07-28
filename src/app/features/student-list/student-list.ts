import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { StudentService } from '../../services/student.service';
import { Student } from '../../model/student.model';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of, startWith } from 'rxjs';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './student-list.html',
  styleUrls: ['./student-list.css']
})
export class StudentListComponent {
  
  private studentService = inject(StudentService);
  private fb = inject(FormBuilder);

  errorMessage = signal<string>('');
  isModalOpen: boolean = false;

  students = toSignal(
    this.studentService.getStudents().pipe(
      catchError(() => {
        this.errorMessage.set('Impossible de charger les étudiants.');
        return of([] as Student[]);
      }),
      startWith([])
    ),
    { initialValue: [] }
  );

  studentForm: FormGroup = this.fb.group({
    nom: ['', [Validators.required, Validators.pattern(/^[a-zA-Zà-ÿÀ-ß\s-]+$/)]],
    prenom: ['', [Validators.required, Validators.pattern(/^[a-zA-Zà-ÿÀ-ß\s-]+$/)]],
    // Email avec validation obligatoire du domaine @ecole221.com
    email: ['', [Validators.required, Validators.email, Validators.pattern(/^[a-zA-Z0-9._%+-]+@ecole221\.com$/)]],
    // Téléphone sénégalais (ex: +221 suivi de 70, 75, 76, 77 ou 78 à 7 chiffres, ou juste les 9 chiffres)
    telephone: ['', [Validators.required, Validators.pattern(/^(?:\+221)?(70|75|76|77|78|71)[0-9]{7}$/)]]
  });

  openModal(): void {
    this.isModalOpen = true;
    this.studentForm.reset();
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  onSubmit(): void {
    if (this.studentForm.valid) {
      this.studentService.createStudent(this.studentForm.value).subscribe({
        next: () => {
          this.closeModal();
          window.location.reload(); // Recharge la liste
        },
        error: (err) => console.error('Erreur lors de la création :', err)
      });
    }
  }
}