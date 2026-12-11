import { INestApplication } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import buildConfigFilePath from '../../../../app/config/buildConfigFilePath';

import { CoscradUserRole, HttpStatusCode } from '@coscrad/api-interfaces';
import * as request from 'supertest';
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
import { AggregateId } from '../../../types/AggregateId';
import { AccessControlList } from '../../shared/access-control/access-control-list.entity';
import { CoscradUserWithGroups } from '../../user-management/user/entities/user/coscrad-user-with-groups';
import { CoscradUser } from '../../user-management/user/entities/user/coscrad-user.entity';
import buildDummyUuid from '../../__tests__/utilities/buildDummyUuid';
import {
    ISpatialFeatureQueryRepository,
    SPATIAL_FEATURE_QUERY_REPOSITORY_TOKEN,
} from './spatial-feature-query-repository.interface';
import { EventSourcedSpatialFeatureViewModel } from './spatial-feature.view-model.event-sourced';

const buildDetailEndpoint = (id: AggregateId) => `/resources/SpatialFeatures/${id}`;

const userId = buildDummyUuid(43);

const unpublishedSpatialFeatureWithUserInACL = buildTestInstance(
    EventSourcedSpatialFeatureViewModel,
    {
        id: buildDummyUuid(3),
        isPublished: false,
        accessControlList: new AccessControlList({
            allowedUserIds: [userId],
        }),
    }
);

const unpublishedSpatialFeature = buildTestInstance(EventSourcedSpatialFeatureViewModel, {
    id: buildDummyUuid(1),
    isPublished: false,
});

const publishedSpatialFeature = buildTestInstance(EventSourcedSpatialFeatureViewModel, {
    id: buildDummyUuid(2),
    isPublished: true,
});

describe(`when querying for spatial feature: fetch by id`, () => {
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
    });

    afterAll(async () => {
        await app.close();

        databaseProvider.close();
    });

    describe(`when the user is unauthenticated`, () => {
        beforeAll(async () => {
            await setItUp();
        });

        describe(`when the spatial feature is public`, () => {
            describe(`when there is a spatial feature with the given ID`, () => {
                beforeEach(async () => {
                    await spatialFeatureQueryRepository.create(publishedSpatialFeature);
                });

                it(`should find it`, async () => {
                    const endpoint = buildDetailEndpoint(publishedSpatialFeature.id);

                    const res = await request(app.getHttpServer()).get(endpoint);

                    expect(res.status).toBe(HttpStatusCode.ok);
                });
            });
        });

        describe(`when the spatial feature is unpublished`, () => {
            describe(`when searching for a unpublished spatial feature`, () => {
                beforeEach(async () => {
                    await spatialFeatureQueryRepository.create(unpublishedSpatialFeature);
                });

                it(`should return not found`, async () => {
                    const endpoint = buildDetailEndpoint(unpublishedSpatialFeature.id);

                    const res = await request(app.getHttpServer()).get(endpoint);

                    expect(res.status).toBe(HttpStatusCode.notFound);
                });
            });
        });

        describe(`when the spatial feature does not exist`, () => {
            it(`should return not found`, async () => {
                const res = await request(app.getHttpServer()).get(
                    buildDetailEndpoint(buildDummyUuid(404))
                );

                expect(res.status).toBe(HttpStatusCode.notFound);
            });
        });
    });

    describe(`when the user is an ordinary user (viewer)`, () => {
        beforeAll(async () => {
            const ordinaryUser = buildTestInstance(CoscradUser, {
                id: userId,
                roles: [CoscradUserRole.viewer],
            });

            await setItUp(new CoscradUserWithGroups(ordinaryUser, []));
        });

        describe(`when the spatial feature is published`, () => {
            beforeEach(async () => {
                await spatialFeatureQueryRepository.create(publishedSpatialFeature);
            });

            it(`should find it`, async () => {
                const endpoint = buildDetailEndpoint(publishedSpatialFeature.id);

                const res = await request(app.getHttpServer()).get(endpoint);

                expect(res.status).toBe(HttpStatusCode.ok);
            });
        });

        describe(`when the spatial feature is not published`, () => {
            describe(`when the user is in the ACL`, () => {
                beforeEach(async () => {
                    await spatialFeatureQueryRepository.create(
                        unpublishedSpatialFeatureWithUserInACL
                    );
                });

                it(`should find it`, async () => {
                    const endpoint = buildDetailEndpoint(unpublishedSpatialFeatureWithUserInACL.id);

                    const res = await request(app.getHttpServer()).get(endpoint);

                    expect(res.status).toBe(HttpStatusCode.ok);
                });
            });

            describe(`when the user is not in the ACL`, () => {
                beforeEach(async () => {
                    await spatialFeatureQueryRepository.create(unpublishedSpatialFeature);
                });

                it(`should return not found`, async () => {
                    const endpoint = buildDetailEndpoint(unpublishedSpatialFeature.id);

                    const res = await request(app.getHttpServer()).get(endpoint);

                    expect(res.status).toBe(HttpStatusCode.notFound);
                });
            });

            describe(`when the spatial feature does not exist`, () => {
                it(`should return not found`, async () => {
                    const res = await request(app.getHttpServer()).get(
                        buildDetailEndpoint(buildDummyUuid(404))
                    );

                    expect(res.status).toBe(HttpStatusCode.notFound);
                });
            });
        });
    });

    describe(`when the user is a system (COSCRAD) admin`, () => {
        beforeAll(async () => {
            const coscradAdminUser = buildTestInstance(CoscradUser, {
                roles: [CoscradUserRole.superAdmin],
            });

            await setItUp(new CoscradUserWithGroups(coscradAdminUser, []));
        });

        describe(`when the spatial feature has not been published`, () => {
            describe(`when there is a spatial feature with the given ID`, () => {
                beforeEach(async () => {
                    await spatialFeatureQueryRepository.create(unpublishedSpatialFeature);
                });

                it(`should find it`, async () => {
                    const endpoint = buildDetailEndpoint(unpublishedSpatialFeature.id);

                    const res = await request(app.getHttpServer()).get(endpoint);

                    expect(res.status).toBe(HttpStatusCode.ok);

                    expect(res.body).toMatchSnapshot();
                });
            });

            describe(`when the spatial feature is published`, () => {
                beforeEach(async () => {
                    await spatialFeatureQueryRepository.create(publishedSpatialFeature);
                });

                it(`should return the expected result`, async () => {
                    const endpoint = buildDetailEndpoint(publishedSpatialFeature.id);

                    const res = await request(app.getHttpServer()).get(endpoint);

                    expect(res.status).toBe(HttpStatusCode.ok);

                    expect(res.body.actions).not.toEqual([]);
                });
            });

            describe(`when the spatial feature does not exist`, () => {
                it(`should return not found`, async () => {
                    const res = await request(app.getHttpServer()).get(
                        buildDetailEndpoint(buildDummyUuid(404))
                    );

                    expect(res.status).toBe(HttpStatusCode.notFound);
                });
            });
        });
    });

    describe(`when the user is a project admin`, () => {
        beforeAll(async () => {
            const coscradAdminUser = buildTestInstance(CoscradUser, {
                roles: [CoscradUserRole.projectAdmin],
            });

            await setItUp(new CoscradUserWithGroups(coscradAdminUser, []));
        });

        describe(`when the spatial feature is published`, () => {
            beforeEach(async () => {
                await spatialFeatureQueryRepository.create(publishedSpatialFeature);
            });

            it(`should return the expected result`, async () => {
                const endpoint = buildDetailEndpoint(publishedSpatialFeature.id);

                const res = await request(app.getHttpServer()).get(endpoint);

                expect(res.status).toBe(HttpStatusCode.ok);

                expect(res.body.actions).not.toEqual([]);
            });
        });

        describe(`when the spatial feature has not been published`, () => {
            beforeEach(async () => {
                await spatialFeatureQueryRepository.create(unpublishedSpatialFeature);
            });

            it(`should find it`, async () => {
                const endpoint = buildDetailEndpoint(unpublishedSpatialFeature.id);

                const res = await request(app.getHttpServer()).get(endpoint);

                expect(res.status).toBe(HttpStatusCode.ok);
            });
        });

        describe(`when the spatial feature does not exist`, () => {
            it(`should return not found`, async () => {
                const res = await request(app.getHttpServer()).get(
                    buildDetailEndpoint(buildDummyUuid(321))
                );

                expect(res.status).toBe(HttpStatusCode.notFound);
            });
        });
    });
});
