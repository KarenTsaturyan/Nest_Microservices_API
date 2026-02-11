import { SERVICES_PORTS } from '@app/common';
import { HttpService } from '@nestjs/axios';
import { HttpException, Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class EventsService {
  private readonly eventServiceUrl = `http://localhost:${SERVICES_PORTS.EVENTS_SERVICE}`;

  constructor(private readonly httpservice: HttpService) {}

  async create(data: object, userId: string, userRole: string) {
    try {
      const res = await firstValueFrom(
        this.httpservice.post(this.eventServiceUrl, data, {
          headers: {
            'x-user-id': userId,
            'x-user-role': userRole,
          },
        }),
      );

      return res.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async findAll() {
    try {
      const res = await firstValueFrom(
        this.httpservice.get(this.eventServiceUrl),
      );

      return res.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async findMyEvents(userId: string) {
    try {
      const res = await firstValueFrom(
        this.httpservice.get(`${this.eventServiceUrl}/my-events`, {
          headers: {
            'x-user-id': userId,
          },
        }),
      );

      return res.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async findOne(id: string) {
    try {
      const res = await firstValueFrom(
        this.httpservice.get(`${this.eventServiceUrl}/${id}`),
      );

      return res.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async update(id: string, data: object, userId: string, userRole: string) {
    try {
      const res = await firstValueFrom(
        this.httpservice.put(`${this.eventServiceUrl}/${id}`, data, {
          headers: {
            'x-user-id': userId,
            'x-user-role': userRole,
          },
        }),
      );

      return res.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async publish(id: string, userId: string, userRole: string) {
    try {
      const res = await firstValueFrom(
        this.httpservice.post(
          `${this.eventServiceUrl}/${id}/publish`,
          {}, // add later
          {
            headers: {
              'x-user-id': userId,
              'x-user-role': userRole,
            },
          },
        ),
      );

      return res.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async cancel(id: string, userId: string, userRole: string) {
    try {
      const res = await firstValueFrom(
        this.httpservice.post(
          `${this.eventServiceUrl}/${id}/cancel`,
          {}, // add later
          {
            headers: {
              'x-user-id': userId,
              'x-user-role': userRole,
            },
          },
        ),
      );

      return res.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  private handleError(error: unknown): never {
    const err = error as {
      response?: { data: string | object; status: number };
    };

    if (err.response) {
      throw new HttpException(err.response.data, err.response.status);
    }
    throw new HttpException('Something went wrong', 503);
  }
}
