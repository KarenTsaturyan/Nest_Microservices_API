export interface IUser {
  id: string;
  name: string;
  email: string;
  createdAT: Date;
  updatedAT: Date;
}

export interface IAuthUser extends Pick<IUser, 'id' | 'email'> {
  roles: string[];
}
