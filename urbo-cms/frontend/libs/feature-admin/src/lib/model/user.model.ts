export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  roles: Array<string>;
  permissions: Array<string>;
}
