import CodeViewer from '../CodeViewer';

export default function CodeViewerExample() {
  // Mock generated files for demonstration
  const mockFiles = [
    {
      path: "src/auth/auth.service.ts",
      language: "typescript",
      size: 1243,
      content: `import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    const user = await this.usersService.findOne(username);
    if (user && user.password === password) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { username: user.username, sub: user.userId };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}`
    },
    {
      path: "src/auth/auth.controller.ts",
      language: "typescript", 
      size: 897,
      content: `import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './local-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Body() loginDto: any) {
    return this.authService.login(loginDto);
  }
}`
    },
    {
      path: "src/users/users.service.ts",
      language: "typescript",
      size: 654,
      content: `import { Injectable } from '@nestjs/common';

@Injectable()
export class UsersService {
  private readonly users = [
    {
      userId: 1,
      username: 'john',
      password: 'changeme',
    },
    {
      userId: 2,
      username: 'maria',
      password: 'guess',
    },
  ];

  async findOne(username: string): Promise<any | undefined> {
    return this.users.find(user => user.username === username);
  }
}`
    }
  ];

  const mockTestResults = {
    total: 15,
    passed: 12,
    failed: 3
  };

  return (
    <div className="h-96">
      <CodeViewer files={mockFiles} testResults={mockTestResults} />
    </div>
  );
}