import { IsEmail, IsNotEmpty, Matches } from "class-validator";

export class VerifyRegistrationDto {
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @Matches(/^\d{6}$/)
    code: string;
}