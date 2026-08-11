import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsItemService } from './transactions-item.service';

describe('TransactionsItemService', () => {
  let service: TransactionsItemService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TransactionsItemService],
    }).compile();

    service = module.get<TransactionsItemService>(TransactionsItemService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
