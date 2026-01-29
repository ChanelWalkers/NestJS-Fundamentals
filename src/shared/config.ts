import { plainToInstance } from "class-transformer";
import { IsString, validateSync } from "class-validator";
import { config } from "dotenv";
import fs from 'fs'
import path from "path";
config({
    path: '.env'
})

if(!fs.existsSync(path.resolve('.env'))) {
    console.log('Khong tim thay file .env');
    process.exit(1);
}

class ConfigSchema {
    @IsString()
    ACCESS_TOKEN_EXPIRES_IN: string

    @IsString()
    REFRESH_TOKEN_EXPIRES_IN: string

    @IsString()
    ACCESS_TOKEN_SECRET: string

    @IsString()
    REFRESH_TOKEN_SECRET: string

    @IsString()
    SECRET_API_KEY: string
}

const configServer = plainToInstance(ConfigSchema, process.env, {
    enableImplicitConversion: true
})


const errorArray = validateSync(configServer);

if(errorArray.length > 0) {
    console.log('file .env chua gia tri khong hop le');
    const errors = errorArray.map(error => {
        return {
            property: error.property,
            constraints: error.constraints,
            value: error.value
        }
    })
    throw errors;
}

const envConfig = configServer;

export default envConfig;