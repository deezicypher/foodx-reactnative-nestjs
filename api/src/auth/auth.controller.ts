import { Body, Controller, Get, HttpCode, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { LocalAuthGuard } from './local-auth.guard';
import { AuthService } from './auth.service';
import { LoginDTO } from './dto/login.dto';
import { VerifyRegistrationDto } from './dto/verfiyReg.dto';
import { ResendDto } from './dto/resend.dto';
import { Throttle } from '@nestjs/throttler';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { ForgotPasswordDTO } from './dto/forgot-password.dto';
import { ResetPasswordDTO } from './dto/reset-password.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LogoutDto } from './dto/logout.dto';
import { UpdateProfileDto } from '../users/dto/update-profile.dto';
import { ChangeEmailDto } from './dto/change-email.dto';
import { VerifyEmailChangeDto } from './dto/verify-email-change.dto';

@Controller('auth')
export class AuthController {

    constructor(
        private authService: AuthService
    ){}


    @UseGuards(LocalAuthGuard)
    @Post('login')
    async login(@Body() dto:LoginDTO, @Req() req:any){
        return this.authService.login(req.user)
    }

    @Post('register')
    async register(@Body() dto: CreateUserDto){
        return this.authService.register(dto) 
    }

    @Post('refresh')
    async refresh(@Body('refreshToken') refreshToken:string){
        return this.authService.refresh(refreshToken)
    }

    @UseGuards(JwtAuthGuard)
    @Post('logout')
    @HttpCode(200)
    async logout(@Body() dto: LogoutDto, @Req() req: any) {
        return this.authService.logout(req.user.id, dto.refreshToken);
    }

    @UseGuards(JwtAuthGuard)
    @Patch('profile')
    async updateProfile(@Body() dto: UpdateProfileDto, @Req() req: any) {
        return this.authService.updateProfile(req.user.id, dto);
    }

    @UseGuards(JwtAuthGuard)
    @Post('profile/email-change')
    async requestEmailChange(@Body() dto: ChangeEmailDto, @Req() req: any) {
        return this.authService.requestEmailChange(req.user.id, dto.email);
    }

    @UseGuards(JwtAuthGuard)
    @Post('profile/email-change/verify')
    async verifyEmailChange(@Body() dto: VerifyEmailChangeDto, @Req() req: any) {
        return this.authService.verifyEmailChange(req.user.id, dto.code);
    }

    @Post('resend-verification')
    @HttpCode(202)
    @Throttle({ default: { limit: 5, ttl: 60_000 } })
    async resend(@Body() dto: ResendDto) {
        await this.authService.resendVerify(dto);
        return { message: 'If the account exists, a new code has been sent.' };
    }

    @Post('verify-email')
    @HttpCode(200)
    @Throttle({ default: { limit: 10, ttl: 60_000 } })
    async verify(@Body() dto: VerifyRegistrationDto){
        return this.authService.verifyReg(dto)
    }

    @Post('forgot-password')
    @Throttle({ default: { limit: 5, ttl: 60_000 } })
    async forgotPassword(@Body() dto: ForgotPasswordDTO){
        return this.authService.forgotPassword(dto)
    }

    @Post('reset-password')
    @HttpCode(200)
    @Throttle({ default: { limit: 5, ttl: 60_000 } })
    async resetPassword(@Body() dto: ResetPasswordDTO) {
        return this.authService.resetPassword(dto);
    }

    @UseGuards(JwtAuthGuard)
    @Get('profile')
    async profile(@Req() req:any){
        return this.authService.getProfile(req.user.id)
    }
}
