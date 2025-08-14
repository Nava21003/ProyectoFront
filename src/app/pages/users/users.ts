import { Component, inject, OnInit } from '@angular/core';
import { Auth } from '../../services/auth';
import { UserDetail } from '../../interfaces/user-detail';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { RegisterRequest } from '../../interfaces/register-request';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { UpdateUserRequest } from '../../interfaces/update-user';
import { RoleService } from '../../services/role';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    FormsModule, 
    MatIconModule,
    ReactiveFormsModule, 
    CommonModule,
    MatSelectModule,
    MatSnackBarModule
  ],
  templateUrl: './users.html',
})
export class Users implements OnInit {
  private authService = inject(Auth);
  private roleService = inject(RoleService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);

  users: UserDetail[] = [];
  availableRoles: string[] = ['user'];
  isEditing = false;
  currentUserId: string | null = null;
  isLoading = false;

  userForm: FormGroup = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.minLength(6)]],
    roles: [['user'], Validators.required] // Ahora es un array
  });

  ngOnInit() {
    this.loadRoles();
    this.loadUsers();
  }

  loadRoles() {
    this.roleService.getRoles().subscribe({
      next: (roles) => {
        this.availableRoles = roles.map((r: any) => r.name);
        if (!this.availableRoles.includes('user')) {
          this.availableRoles.push('user');
        }
      },
      error: (err) => {
        console.error('Error loading roles:', err);
        this.showSnackBar('Error al cargar los roles', 'error');
      }
    });
  }

  loadUsers() {
    this.isLoading = true;
    this.authService.getAll().subscribe({
      next: (users) => {
        this.users = users;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading users:', err);
        this.isLoading = false;
        this.showSnackBar('Error al cargar usuarios', 'error');
      }
    });
  }

  onSubmit() {
    if (this.userForm.invalid) {
      this.markFormGroupTouched(this.userForm);
      return;
    }

    const formData = this.userForm.value;

    if (this.isEditing && this.currentUserId) {
      this.updateUser(formData);
    } else {
      this.registerUser(formData);
    }
  }

  private updateUser(formData: any) {
    this.isLoading = true;
    const updateData: UpdateUserRequest = {
      fullName: formData.fullName,
      email: formData.email,
      roles: formData.roles // Ya es un array, no necesita parseo
    };

    this.authService.updateUser(this.currentUserId!, updateData).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.isSuccess) {
          this.showSnackBar('Usuario actualizado correctamente', 'success');
          this.resetForm();
          this.loadUsers();
        } else {
          this.showSnackBar(response.message || 'Error desconocido', 'error');
        }
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Update error:', err);
        this.showSnackBar(err.error?.message || 'Error técnico al actualizar', 'error');
      }
    });
  }

  private registerUser(formData: any) {
    if (!formData.password) {
      this.showSnackBar('La contraseña es requerida para nuevos usuarios', 'warning');
      return;
    }

    this.isLoading = true;
    const registerData: RegisterRequest = {
      fullName: formData.fullName,
      email: formData.email,
      password: formData.password,
      roles: formData.roles // Ya es un array
    };

    this.authService.register(registerData).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.isSuccess) {
          this.showSnackBar('Usuario registrado correctamente', 'success');
          this.resetForm();
          this.loadUsers();
        } else {
          this.showSnackBar(response.message || 'Error desconocido', 'error');
        }
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Registration error:', err);
        this.showSnackBar(err.error?.message || 'Error técnico al registrar', 'error');
      }
    });
  }

  editUser(user: UserDetail) {
    this.isEditing = true;
    this.currentUserId = user.id;
    this.userForm.patchValue({
      fullName: user.fullName,
      email: user.email,
      roles: user.roles || ['user'] // Asignamos array directamente
    });
  }

  deleteUser(userId: string) {
    if (confirm('¿Estás seguro de eliminar este usuario?')) {
      this.isLoading = true;
      this.authService.deleteUser(userId).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.isSuccess) {
            this.showSnackBar('Usuario eliminado correctamente', 'success');
            this.loadUsers();
          } else {
            this.showSnackBar(response.message || 'Error desconocido', 'error');
          }
        },
        error: (err) => {
          this.isLoading = false;
          console.error('Delete error:', err);
          this.showSnackBar(err.error?.message || 'Error técnico al eliminar', 'error');
        }
      });
    }
  }

  resetForm() {
    this.userForm.reset({
      roles: ['user']
    });
    this.isEditing = false;
    this.currentUserId = null;
  }

  cancelEdit() {
    this.resetForm();
  }

  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  private showSnackBar(message: string, type: 'success' | 'error' | 'warning' | 'info') {
    this.snackBar.open(message, 'Cerrar', {
      duration: 5000,
      panelClass: [`snackbar-${type}`]
    });
  }
}