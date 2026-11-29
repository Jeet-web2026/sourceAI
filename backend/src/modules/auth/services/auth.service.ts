import { Injectable } from '@nestjs/common';
import { SignInRequestDto } from '../dtos/signinRequest.dto';

@Injectable()
export class AuthService {
  public signIn(signInDto: SignInRequestDto) {
    return signInDto;
  }
}
