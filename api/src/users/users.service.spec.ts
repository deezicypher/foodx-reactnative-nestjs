import { UsersService } from './users.service';

describe('UsersService', () => {
  const user = {
    id: 'user-1',
    name: 'Test User',
    email: 'test@example.com',
    phone: '5551234',
    address1: 'One Main St',
    address2: null,
    password: 'must-not-be-returned',
  };
  const userRepo = {
    findOne: jest.fn(),
    update: jest.fn(),
  };
  let service: UsersService;

  beforeEach(async () => {
    jest.clearAllMocks();
    service = new UsersService(userRepo as never);
  });

  it('returns only public profile fields', async () => {
    userRepo.findOne.mockResolvedValue(user);

    await expect(service.findProfile(user.id)).resolves.toEqual({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address1: user.address1,
      address2: user.address2,
    });
    expect(userRepo.findOne).toHaveBeenCalledWith({
      where: { id: user.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address1: true,
        address2: true,
      },
    });
  });

  it('trims profile values and turns blank optional fields into null', async () => {
    userRepo.update.mockResolvedValue({ affected: 1 });
    userRepo.findOne.mockResolvedValue(user);

    await service.updateProfile(user.id, {
      name: ' Updated User ',
      phone: ' 555 5678 ',
      address1: '  New address ',
      address2: '   ',
    });

    expect(userRepo.update).toHaveBeenCalledWith(user.id, {
      name: 'Updated User',
      phone: '555 5678',
      address1: 'New address',
      address2: null,
    });
  });

  it('leaves optional fields unchanged when they are omitted', async () => {
    userRepo.update.mockResolvedValue({ affected: 1 });
    userRepo.findOne.mockResolvedValue(user);

    await service.updateProfile(user.id, { name: ' Updated User ' });

    expect(userRepo.update).toHaveBeenCalledWith(user.id, {
      name: 'Updated User',
    });
  });
});
