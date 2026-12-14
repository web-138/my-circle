import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { CoreModule } from '../core/core.module';
import { OutboxDispatcherService } from './outbox-dispatcher.service';

@Module({
  imports: [CoreModule],
  providers: [OutboxDispatcherService],
})
class WorkerModule {}

async function bootstrapWorker() {
  const app = await NestFactory.createApplicationContext(WorkerModule);
  const dispatcher = app.get(OutboxDispatcherService);

  const poll = async () => {
    try {
      await dispatcher.processPendingBatch();
    } catch (err) {
      console.error('Worker batch error:', err);
    }
  };

  setInterval(poll, 5000);
}

bootstrapWorker();
