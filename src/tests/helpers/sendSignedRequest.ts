import http from 'http';
import { AddressInfo } from 'net';
import express, { NextFunction, Request, Response } from 'express';
import { sign, Request as Aws4Request, Credentials as Aws4Credentials } from 'aws4';
import { awsVerify, AwsVerifyOptions, rawBodyBufferFromStream, rawBodyFromStream, rawBodyFromVerify } from '../..';

export const parsers = ['json', 'urlencoded', 'raw', 'customString', 'customBuffer', 'none'] as const;
export type ParserTypes = (typeof parsers)[number];

export interface ExpressAppOptions {
  parser: ParserTypes;
  path: string;
  testRouter: (req: Request, res: Response, next: NextFunction) => void;
}

const expressApp = (optionsAwsVerify: AwsVerifyOptions, optionsExpress: ExpressAppOptions) => {
  const routePath = optionsExpress.path.substring(0, optionsExpress.path.indexOf('?')) ?? '/';
  const app = express();
  switch (optionsExpress.parser) {
    case 'json': {
      app.use(express.json({ type: '*/*', verify: rawBodyFromVerify }));
      break;
    }
    case 'urlencoded': {
      app.use(express.urlencoded({ extended: true, type: '*/*', verify: rawBodyFromVerify }));
      break;
    }
    case 'raw': {
      app.use(express.raw({ type: '*/*', verify: rawBodyFromVerify }));
      break;
    }
    case 'none': {
      break;
    }
    case 'customString': {
      app.use(rawBodyFromStream);
      break;
    }
    case 'customBuffer': {
      app.use(rawBodyBufferFromStream);
      break;
    }
    default: {
      throw new Error('Parser not implemented');
    }
  }

  app.use(awsVerify(optionsAwsVerify));
  app.all(routePath, optionsExpress.testRouter);

  return app;
};

const sendRawRequest = (
  app: express.Express,
  method: string,
  path: string,
  headers: http.IncomingHttpHeaders,
  body?: string | Buffer,
): Promise<number> =>
  new Promise((resolve, reject) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address() as AddressInfo;
      const definedHeaders = Object.fromEntries(Object.entries(headers).filter(([, value]) => value !== undefined));
      const req = http.request({ host: '127.0.0.1', port, method, path, headers: definedHeaders }, (res) => {
        res.resume();
        res.on('end', () => server.close(() => resolve(res.statusCode ?? 0)));
      });
      req.on('error', (error) => server.close(() => reject(error)));
      req.end(body);
    });
  });

export const sendSignedRequest = async (
  optionsAwsVerify: AwsVerifyOptions,
  optionsAwsSigned: Aws4Request,
  optionsExpress: Partial<ExpressAppOptions>,
  aws4Credentials: Aws4Credentials,
  expectedHttpCode: number,
  afterSignedRequest?: Aws4Request,
  afterAuthorizationSignature?: string,
) => {
  const signedRequest = sign(optionsAwsSigned, aws4Credentials);
  const modifiedRequest = {
    ...signedRequest,
    ...afterSignedRequest,
    headers: {
      ...signedRequest.headers,
      ...afterSignedRequest?.headers,
      ['Authorization']: afterAuthorizationSignature ?? signedRequest.headers?.Authorization,
    } as http.IncomingHttpHeaders,
  };

  const app = expressApp(optionsAwsVerify, {
    parser: 'json',
    path: optionsAwsSigned.path ?? '/',
    testRouter: (req, res, _next) => {
      res.send(req.query);
    },
    ...optionsExpress,
  });

  const statusCode = await sendRawRequest(
    app,
    optionsAwsSigned.method ?? 'GET',
    optionsAwsSigned.path ?? '/',
    modifiedRequest.headers,
    optionsAwsSigned.body,
  );
  if (statusCode !== expectedHttpCode) {
    throw new Error(`expected ${expectedHttpCode}, got ${statusCode}`);
  }

  return modifiedRequest.headers?.Authorization;
};
