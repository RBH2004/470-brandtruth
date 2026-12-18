import { AppService } from './app.service.js';
export declare class AppController {
    private readonly appService;
    constructor(appService: AppService);
    styleGuide(): {
        title: string;
    };
    forbidden(): {
        title: string;
    };
    notFound(): {
        title: string;
    };
    getHealth(): {
        status: string;
    };
}
