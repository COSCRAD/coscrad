import { CoscradUserRole, HttpStatusCode } from '@coscrad/api-interfaces';
import { INestApplication } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import buildConfigFilePath from '../../../../app/config/buildConfigFilePath';
import { Environment } from '../../../../app/config/constants/environment';
import buildMockConfigService from '../../../../app/config/__tests__/utilities/buildMockConfigService';
import { SpatialFeatureModule } from '../../../../app/domain-modules/spatial-feature.module';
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
    ISpatialFeatureQueryRepository,
    SPATIAL_FEATURE_QUERY_REPOSITORY_TOKEN,
} from './spatial-feature-query-repository.interface';
import { EventSourcedSpatialFeatureViewModel } from './spatial-feature.view-model.event-sourced';

const dummyUserId = buildDummyUuid(5);

const indexEndpoint = `/resources/spatialFeatures`;

const unpublishedSpatialFeature = buildTestInstance(EventSourcedSpatialFeatureViewModel, {
    id: buildDummyUuid(3),
    isPublished: false,
});

const publishedSpatialFeature = buildTestInstance(EventSourcedSpatialFeatureViewModel, {
    id: buildDummyUuid(2),
    isPublished: true,
});

const unpublishedSpatialFeatureWithUserInACL = buildTestInstance(
    EventSourcedSpatialFeatureViewModel,
    {
        id: buildDummyUuid(4),
        isPublished: false,
        accessControlList: new AccessControlList({
            allowedUserIds: [dummyUserId],
        }),
    }
);

describe(`when querying for a spatial feature: fetch many`, () => {
    let app: INestApplication;

    let databaseProvider: ArangoDatabaseProvider;

    let spatialFeatureQueryRepository: ISpatialFeatureQueryRepository;

    const setItUp = async (userWithGroups?: CoscradUserWithGroups) => {
        const moduleRef = await Test.createTestingModule({
            imports: [
                ConfigModule.forRoot({
                    isGlobal: true,
                    envFilePath: buildConfigFilePath(Environment.test),
                    cache: false,
                }),

                PersistenceModule.forRootAsync(),
                SpatialFeatureModule,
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

        spatialFeatureQueryRepository = app.get(SPATIAL_FEATURE_QUERY_REPOSITORY_TOKEN);

        await app.init();
    };

    beforeEach(async () => {
        await databaseProvider.clearViews();

        await spatialFeatureQueryRepository.createMany([
            publishedSpatialFeature,
            unpublishedSpatialFeature,
            unpublishedSpatialFeatureWithUserInACL,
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

        it(`should only return published spatial feature`, async () => {
            const res = await request(app.getHttpServer()).post(indexEndpoint);

            expect(res.status).toBe(HttpStatusCode.createdResource);

            const {
                body: { entities, page, count },
            } = res;

            expect(page).toBe(1);

            expect(count).toBe(1);

            expect(entities).toHaveLength(1);

            const result = entities[0] as EventSourcedSpatialFeatureViewModel;

            expect(result.id).toBe(publishedSpatialFeature.id);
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

        it(`should not return the unpublished spatial feature`, async () => {
            const res = await request(app.getHttpServer()).post(indexEndpoint);

            expect(res.status).toBe(HttpStatusCode.createdResource);

            expect(res.body.entities).toHaveLength(2);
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

        it(`should return the unpublished spatial feature`, async () => {
            const res = await request(app.getHttpServer()).post(indexEndpoint);

            const numberOfUnpublishedSpatialFeatures = 2;

            const numberOfPublishedSpatialFeatures = 1;

            expect(res.status).toBe(HttpStatusCode.createdResource);

            expect(res.body.entities).toHaveLength(
                numberOfPublishedSpatialFeatures + numberOfUnpublishedSpatialFeatures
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

        it(`should return all spatial features`, async () => {
            const res = await request(app.getHttpServer()).post(indexEndpoint);

            const numberOfUnpublishedSpatialFeatures = 2;

            const numberOfPublishedSpatialFeatures = 1;

            expect(res.status).toBe(HttpStatusCode.createdResource);

            expect(res.body.entities).toHaveLength(
                numberOfPublishedSpatialFeatures + numberOfUnpublishedSpatialFeatures
            );

            expect(res.body.entities).toMatchSnapshot();
        });
    });
});
