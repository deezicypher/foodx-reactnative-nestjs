import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs'

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>
  ){}

  async create(dto: CreateUserDto) {
    const email = dto.email.trim().toLowerCase();
    const existingUser = await this.findOneByEmail(email)
    if(existingUser?.isEmailVerified) throw new ConflictException("User with this email already exists")
    try{
    const pass = await bcrypt.hash(dto.password, 12)
    const user = existingUser?this.userRepo.save({...existingUser,
      email,
      name:dto.name, password:pass}):this.userRepo.save(
        this.userRepo.create({...dto,email,password:pass})
      )
    return user
    }catch(err){
      console.log(err)
      if ((err as { code?: string }).code === '23505') { // Postgres unique violation
        throw new ConflictException('Please try again');
      }
      throw new InternalServerErrorException('Unable to proceed further at the moment')
    }
  }

  findAll() {
    return this.userRepo.find({order:{createdAt:"DESC"}});
  }

  findOne(id: string) {
    return this.userRepo.findOneBy({id});
  }
  
  findOneByEmail(email: string) : Promise<User | null> {
    return this.userRepo
      .createQueryBuilder('user')
      .where('LOWER(user.email) = :email', { email: email.trim().toLowerCase() })
      .getOne();
  }

  async findProfile(
    id: string,
  ): Promise<Pick<User, 'id' | 'name' | 'email' | 'phone' | 'address1' | 'address2'>> {
    const user = await this.userRepo.findOne({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address1: true,
        address2: true,
      },
    });

    if (!user) throw new NotFoundException('User not found');
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address1: user.address1,
      address2: user.address2,
    };
  }

  async updateProfile(id: string, dto: UpdateProfileDto) {
    const name = dto.name.trim();
    if (!name) throw new BadRequestException('Name cannot be empty');

    const changes: Partial<Pick<User, 'name' | 'phone' | 'address1' | 'address2'>> = {
      name,
    };
    if (dto.phone !== undefined) changes.phone = dto.phone?.trim() || null;
    if (dto.address1 !== undefined) changes.address1 = dto.address1?.trim() || null;
    if (dto.address2 !== undefined) changes.address2 = dto.address2?.trim() || null;

    const updateResult = await this.userRepo.update(id, changes);

    if (!updateResult.affected) throw new NotFoundException('User not found');
    return this.findProfile(id);
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: string) {
    return this.userRepo.delete(id);
  }
}
