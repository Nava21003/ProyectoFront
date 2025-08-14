import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Component } from '@angular/core';
import { Home } from './pages/home/home';
import { Register } from './pages/register/register';
import { Account } from './pages/account/account';
import { authGuard } from './guards/auth-guard';
import { Users } from './pages/users/users';
import { roleGuard } from './guards/role-guard';
import { Role } from './pages/role/role';
import { ForgetPassword } from './pages/forget-password/forget-password';
import { ResetPassword } from './pages/reset-password/reset-password';
import { ChangePassword } from './pages/change-password/change-password';
import { SobreNosotros } from './pages/sobre-nosotros/sobre-nosotros';
import { Contactanos } from './pages/contactanos/contactanos';
import { ComentariosComponent } from './pages/comentarios/comentarios';
import { InventarioComponent } from './pages/inventario/inventario';
import { ProveedoresComponent } from './pages/proveedores/proveedores';
import { ProductosComponent } from './pages/productos/productos';
import { ComprasComponent } from './pages/compras/compras';
import { CotizacionComponent } from './pages/cotizacion/cotizacion';
import { VentasComponent } from './pages/ventas/ventas';
import { PreguntasComponent } from './pages/preguntas/preguntas';
import { CotizacionModuloComponent } from './pages/cotizacion-modulo/cotizacion-modulo';
import { ClienteProducto } from './pages/cliente-producto/cliente-producto';
import { DashboardComponent } from './pages/dashboard/dashboard';


export const routes: Routes = [

    {
        path: '',
        component: Home
    },
    {
        path: 'sobre-nosotros',
        component: SobreNosotros
    },
    {
        path: 'contactanos',
        component: Contactanos
    },
    {
        path: 'cotizacion',
        component: CotizacionComponent
    },
    {
        path: 'login', 
        component: Login
    },
    {
        path: 'register', 
        component: Register
    },
    {
        path: 'account/:id', 
        component: Account,
        canActivate: [authGuard]
    },
    {
        path: 'forget-password',
        component: ForgetPassword
    },
    {
        path: 'reset-password',
        component: ResetPassword
    },
    {
        path:'change-password',
        component: ChangePassword,
        canActivate: [authGuard],
    },
    {
        path: 'users',
        component: Users,
        canActivate: [roleGuard],
        data: {
            roles: ['admin']
        }
    },
    {
        path: 'role',
        component: Role,
        canActivate: [roleGuard],
        data: {
            roles: ['admin']
        }
    },
    {
        path: 'proveedores',
        component: ProveedoresComponent,
        canActivate: [roleGuard],
        data: {
            roles: ['admin']
        }
    },
    {
        path: 'productos',
        component: ProductosComponent,
        canActivate: [roleGuard],
        data: {
            roles: ['admin']
        }
    },
    {
        path: 'compras',
        component: ComprasComponent,
        canActivate: [roleGuard],
        data: {
            roles: ['admin']
        }
    },
    {
        path: 'comentarios',
        component: ComentariosComponent,
        canActivate: [roleGuard],
        data: {
            roles: ['admin']
        }
    },
    {
        path: 'inventario',
        component: InventarioComponent,
        canActivate: [roleGuard],
        data: {
            roles: ['admin']
        }
    },
     {
        path: 'preguntas',
        component: PreguntasComponent,
        canActivate: [roleGuard],
        data: {
            roles: ['admin']
        }
    },
    {
        path: 'ventas',
        component: VentasComponent,
        canActivate: [roleGuard],
        data: {
            roles: ['admin']
        }
    },
    {
        path: 'cotizaciones-modulo',
        component: CotizacionModuloComponent,
        canActivate: [roleGuard],
        data: {
            roles: ['admin']
        }
    },
    {
        path: 'cliente-producto',
        component: ClienteProducto,
        canActivate: [roleGuard],
        data: {
            roles: ['cliente']
        }
    },
    {
        path: 'dashboard',
        component: DashboardComponent,
        canActivate: [roleGuard],
        data: {
            roles: ['admin']
        }
    }
];
