import { Exclude } from 'class-transformer';
import { IsEmail, IsString, IsStrongPassword } from 'class-validator';
import { IsMatch } from './decorators/custom.validator.decorator';

export class LoginBodyDTO {
  @IsEmail({}, { message: 'Email không đúng định dạng' })
  email: string;

  @IsString()
  password: string;
}

export class LoginResDTO {
  accessToken: string;
  refreshToken: string;

  constructor(partial: Partial<LoginResDTO>) {
    Object.assign(this, partial);
  }
}

export class RegisterBodyDTO extends LoginBodyDTO {
  @IsString()
  name: string;

  @IsMatch('password', { message: 'Mật khẩu phải trùng với xác nhận mật khẩu' })
  confirmPassword: string;
}

export class RegisterResDTO {
  id: number;
  email: string;
  @Exclude()
  password: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<RegisterResDTO>) {
    Object.assign(this, partial);
  }
}

export class RefreshTokenResDTO extends LoginResDTO {}

export class RefreshTokenBodyDTO {
  @IsString()
  refreshToken: string;
}
