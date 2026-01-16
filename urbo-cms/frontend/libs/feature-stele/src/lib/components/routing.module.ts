import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './basic-stele/dashboard/dashboard.component';
import { SteleConfigurationDashboardComponent } from './config-stele/stele-configuration-dashboard.component';
import { FormSteleComponent } from './basic-stele/form/form-stele.component';
import { FormSteleConfigurationComponent } from './config-stele/form/form-stele-configuration.component';
import { SlideFoldersDashboardComponent } from './slides/slide-folders-dashboard.component';
import { SlideFolderDetailComponent } from './slides/details/slide-folder-detail.component';
import { ContactComponent } from './contact/contact.component';

const routes: Routes = [
  {
    path: '',
    component: DashboardComponent,
  },
  {
    path: 'configurations',
    component: SteleConfigurationDashboardComponent,
  },
  {
    path: 'contacts',
    component: ContactComponent,
  },
  {
    path: 'create-basic-stele',
    component: FormSteleComponent,
  },
  {
    path: 'edit-basic-stele/:id',
    component: FormSteleComponent,
  },
  {
    path: 'configurations/create-config-stele',
    component: FormSteleConfigurationComponent,
  },
  {
    path: 'configurations/edit-config-stele/:id',
    component: FormSteleConfigurationComponent,
  },
  { path: 'slides/folders', component: SlideFoldersDashboardComponent },
  { path: 'slides/folders/:id', component: SlideFolderDetailComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RoutingModule {}
