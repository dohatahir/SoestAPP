import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { take } from 'rxjs';
import { AdminAdapter } from '../../../admin.adapter';
import { Role } from '../../../model/role.model';

@Component({
  templateUrl: './user-create.component.html',
  standalone: false,
})
export class UserCreateComponent implements OnInit {
  private readonly adminAdapter = inject(AdminAdapter);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  userForm: FormGroup;
  roles: Role[] = [];

  constructor() {
    this.userForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      roles: [[]],
    });
  }

  ngOnInit() {
    this.loadRoles();
  }

  onCreateUser() {
    if (this.userForm.valid) {
      const userCreateDto = {
        firstName: this.userForm.value.firstName,
        lastName: this.userForm.value.lastName,
        email: this.userForm.value.email,
        roles: this.userForm.value.roles,
      };

      this.adminAdapter
        .createUser(userCreateDto)
        .pipe(take(1))
        .subscribe({
          next: () => {
            void this.router.navigate(['/admin/user/list']);
          },
        });
    }
  }

  private loadRoles() {
    this.adminAdapter.getRoles().subscribe((roles) => {
      this.roles = roles;
    });
  }
}
