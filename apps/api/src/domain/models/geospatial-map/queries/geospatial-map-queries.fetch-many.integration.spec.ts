import { CoscradUserRole } from '@coscrad/api-interfaces';
import { INestApplication } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import buildConfigFilePath from '../../../../app/config/buildConfigFilePath';
import { Environment } from '../../../../app/config/constants/environment';
import buildMockConfigService from '../../../../app/config/__tests__/utilities/buildMockConfigService';
import { HttpStatusCode } from '../../../../app/constants/httpStatusCodes';
import { GeospatialMapModule } from '../../../../app/domain-modules/geospatial-map.module';
import { MockJwtAuthGuard } from '../../../../authorization/mock-jwt-auth-guard';
import { OptionalJwtAuthGuard } from '../../../../authorization/optional-jwt-auth-guard';
import { ArangoConnectionProvider } from '../../../../persistence/database/arango-connection.provider';
import { ArangoDatabaseProvider } from '../../../../persistence/database/database.provider';
import { PersistenceModule } from '../../../../persistence/persistence.module';
import generateDatabaseNameForTestSuite from '../../../../persistence/repositories/__tests__/generateDatabaseNameForTestSuite';
import { buildTestInstance } from '../../../../test-data/utilities';
import { AccessControlList } from '../../shared/access-control/access-control-list.entity';
import { CoscradUserWithGroups } from '../../user-management/user/entities/user/coscrad-user-with-groups';
import { CoscradUser } from '../../user-management/user/entities/user/coscrad-user.entity';
import buildDummyUuid from '../../__tests__/utilities/buildDummyUuid';
import {
    GEOSPATIAL_MAP_QUERY_REPOSITORY_TOKEN,
    IGeospatialMapQueryRepository,
} from '../repositories/geospatial-map-query-repository.interface';
import { GeospatialMapViewModel } from './geospatial-map.view-model';

const dummyUserId = buildDummyUuid(5);

const indexEndpoint = `/resources/maps`;

const unpublishedMap = buildTestInstance(GeospatialMapViewModel, {
    id: buildDummyUuid(2),
    isPublished: false,
});

const publishedMap = buildTestInstance(GeospatialMapViewModel, {
    id: buildDummyUuid(3),
    isPublished: true,
});

const unpublishedMapWithUserInACL = buildTestInstance(GeospatialMapViewModel, {
    id: buildDummyUuid(4),
    isPublished: false,
    accessControlList: new AccessControlList({
        allowedUserIds: [dummyUserId],
    }),
});

const numberOfUnpublishedGeospatialMaps = 2;

const numberOfPublishedGeospatialMaps = 1;

describe(`when querying for a geospatial map: fetch many`, () => {
    let app: INestApplication;

    let databaseProvider: ArangoDatabaseProvider;

    let geospatialMapQueryRepository: IGeospatialMapQueryRepository;

    const setItUp = async (userWithGroups?: CoscradUserWithGroups) => {
        const moduleRef = await Test.createTestingModule({
            imports: [
                ConfigModule.forRoot({
                    isGlobal: true,
                    envFilePath: buildConfigFilePath(Environment.test),
                    cache: false,
                }),

                PersistenceModule.forRootAsync(),
                GeospatialMapModule,
            ],
        })
            .overrideProvider(ConfigService)
            .useValue(
                buildMockConfigService(
                    {
                        ARANGO_DB_NAME: generateDatabaseNameForTestSuite(),
                    },
                    buildConfigFilePath(Environment.test)
                )
            )
            .overrideGuard(OptionalJwtAuthGuard)
            .useValue(new MockJwtAuthGuard(userWithGroups, true))
            .compile();

        await moduleRef.init();

        app = moduleRef.createNestApplication();

        const connectionProvider = app.get(ArangoConnectionProvider);

        databaseProvider = new ArangoDatabaseProvider(connectionProvider);

        geospatialMapQueryRepository = app.get(GEOSPATIAL_MAP_QUERY_REPOSITORY_TOKEN);

        await app.init();
    };

    beforeEach(async () => {
        await databaseProvider.clearViews();

        await geospatialMapQueryRepository.createMany([
            publishedMap,
            unpublishedMap,
            unpublishedMapWithUserInACL,
        ]);
    });

    afterAll(async () => {
        await app.close();

        databaseProvider.close();
    });

    describe(`when the user is unauthenticated`, () => {
        beforeAll(async () => {
            await setItUp();
        });

        it(`should only return published geospatial maps`, async () => {
            const res = await request(app.getHttpServer()).post(indexEndpoint);

            expect(res.status).toBe(HttpStatusCode.createdResource);

            const {
                body: { entities, page, count },
            } = res;

            expect(page).toBe(1);

            expect(count).toBe(1);

            expect(entities).toHaveLength(1);

            const result = entities[0] as GeospatialMapViewModel;

            expect(result.id).toBe(publishedMap.id);
        });
    });

    describe(`when the user is authenticated`, () => {
        beforeAll(async () => {
            const ordinaryUser = buildTestInstance(CoscradUser, {
                id: dummyUserId,
                roles: [CoscradUserRole.viewer],
            });

            await setItUp(new CoscradUserWithGroups(ordinaryUser, []));
        });

        it(`only return the published geospatial map`, async () => {
            const res = await request(app.getHttpServer()).post(indexEndpoint);

            expect(res.status).toBe(HttpStatusCode.createdResource);

            expect(res.body.entities).toHaveLength(2);

            // `.toContainEqual` was failing for some reason, even though logging identical (by value) arrays
            expect(res.body.entities.map(({ id }) => id).sort()).toEqual(
                [publishedMap.id, unpublishedMapWithUserInACL.id].sort()
            );
        });
    });

    describe(`when the user is a system (COSCRAD) admin`, () => {
        beforeAll(async () => {
            const coscradAdminUser = buildTestInstance(CoscradUser, {
                id: dummyUserId,
                roles: [CoscradUserRole.superAdmin],
            });

            await setItUp(new CoscradUserWithGroups(coscradAdminUser, []));
        });

        it(`should return all maps (including those that are unpublished)`, async () => {
            const res = await request(app.getHttpServer()).post(indexEndpoint);

            expect(res.status).toBe(HttpStatusCode.createdResource);

            expect(res.body.entities).toHaveLength(
                numberOfUnpublishedGeospatialMaps + numberOfPublishedGeospatialMaps
            );
        });
    });

    describe(`when the user is a project admin`, () => {
        beforeAll(async () => {
            const coscradAdminUser = buildTestInstance(CoscradUser, {
                id: dummyUserId,
                roles: [CoscradUserRole.projectAdmin],
            });

            await setItUp(new CoscradUserWithGroups(coscradAdminUser, []));
        });

        it(`should return all the maps (including those that are unpublished)`, async () => {
            const res = await request(app.getHttpServer()).post(indexEndpoint);

            expect(res.status).toBe(HttpStatusCode.createdResource);

            expect(res.body.entities).toHaveLength(
                numberOfPublishedGeospatialMaps + numberOfUnpublishedGeospatialMaps
            );

            expect(res.body.entities).toMatchSnapshot();
        });
    });
});
