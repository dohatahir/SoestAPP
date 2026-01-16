import { Component, inject } from '@angular/core';
import { take } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CitizenServiceAdapter } from '../../citizen-service.adapter';
import { Router } from '@angular/router';

@Component({
  selector: 'urbo-cms-citizen-services-form',
  templateUrl: './create-citizen-service.component.html',
  standalone: false,
})
export class CreateCitizenServiceComponent {
  citizenServiceForm: FormGroup;

  private readonly fb = inject(FormBuilder);
  private readonly citizenServiceAdapter = inject(CitizenServiceAdapter);
  private readonly router = inject(Router);

  constructor() {
    this.citizenServiceForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      url: ['', [Validators.required, Validators.pattern(/^(http|https):\/\/[^ "]+$/)]],
      visible: [true],
      favorite: [false],
    });
  }

  onSubmit(): void {
    if (this.citizenServiceForm.valid) {
      this.citizenServiceAdapter
        .createCitizenService(this.citizenServiceForm.value)
        .pipe(take(1))
        .subscribe({
          next: () => {
            this.citizenServiceForm.reset({ visible: true, favorite: false });
            void this.router.navigate(['/citizen-services']);
          },
          error: (error) => {
            console.error('Failed to form citizen service', error);
          },
        });
    }
  }
}
