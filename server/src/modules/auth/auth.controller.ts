import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  UseGuards,
  ConflictException,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthUseCase } from './application/auth.use-case';
import { RegisterDto, LoginDto, ChangePasswordDto } from './application/auth.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('auth')
@Controller('api/v1/auth')
export class AuthController {
  constructor(private readonly authUseCase: AuthUseCase) {}

  @Post('register')
  @HttpCode(201)
  @ApiOperation({ summary: 'Register a new user' })
  async register(@Body() dto: RegisterDto) {
    try {
      return await this.authUseCase.register(dto);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Phone already exists') {
          throw new ConflictException(error.message);
        }
      }
      throw new BadRequestException(error instanceof Error ? error.message : 'Bad request');
    }
  }

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Login with phone and password' })
  async login(@Body() dto: LoginDto) {
    try {
      return await this.authUseCase.login(dto);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Invalid credentials') {
          throw new UnauthorizedException(error.message);
        }
        if (error.message === 'User is disabled') {
          throw new ForbiddenException(error.message);
        }
      }
      throw new BadRequestException(error instanceof Error ? error.message : 'Bad request');
    }
  }

  @Post('change-password')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change password' })
  async changePassword(
    @CurrentUser('id') userId: string,
    @Body() dto: ChangePasswordDto,
  ) {
    try {
      await this.authUseCase.changePassword(userId, dto);
      return { message: 'Password changed successfully' };
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'User not found') {
          throw new NotFoundException(error.message);
        }
        if (error.message === 'Invalid old password') {
          throw new BadRequestException(error.message);
        }
      }
      throw new BadRequestException(error instanceof Error ? error.message : 'Bad request');
    }
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  async getProfile(@CurrentUser('id') userId: string) {
    try {
      return await this.authUseCase.getProfile(userId);
    } catch (error) {
      if (error instanceof Error && error.message === 'User not found') {
        throw new NotFoundException(error.message);
      }
      throw new BadRequestException(error instanceof Error ? error.message : 'Bad request');
    }
  }
}
