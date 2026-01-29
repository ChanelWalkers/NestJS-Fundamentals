import { Injectable } from '@nestjs/common';
import { hash, compare } from 'bcrypt';

const saltRounds = 10;

@Injectable()
export class HashingService {
    // constructor

    hashPwd(value: string) {
        return hash(value, saltRounds);
    }

    compare(value: string, hashed: string) {
        return compare(value, hashed);
    }
}