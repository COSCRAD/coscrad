import {
    AggregateType,
    CoscradDataType,
    GeometricFeatureType,
    ResourceType,
} from '@coscrad/api-interfaces';
import {
    BooleanDataType,
    ExternalEnum,
    NestedDataType,
    NonEmptyString,
    Tuple,
} from '@coscrad/data-types';
import { isBoolean, isNonEmptyObject } from '@coscrad/validation-constraints';
import { ApiProperty } from '@nestjs/swagger';
import { Maybe } from '../../../../lib/types/maybe';
import { NotFound } from '../../../../lib/types/not-found';
import cloneToPlainObject from '../../../../lib/utilities/cloneToPlainObject';
import { ConnectionRecordForResourceViewModel } from '../../../../queries/buildViewModelForResource/viewModels';
import { NoteRecordForResourceViewModel } from '../../../../queries/buildViewModelForResource/viewModels/note-record-for-resource.view-model';
import { EventSourcedTagViewModel } from '../../../../queries/buildViewModelForResource/viewModels/tag.view-model.event-sourced';
import { CoscradDataExample } from '../../../../test-data/utilities';
import { DTO } from '../../../../types/DTO';
import { buildMultilingualTextWithSingleItem } from '../../../common/build-multilingual-text-with-single-item';
import { MultilingualText } from '../../../common/entities/multilingual-text';
import { AggregateId } from '../../../types/AggregateId';
import { AccessControlList } from '../../shared/access-control/access-control-list.entity';
import { ContributionSummary } from '../../user-management';
import { CoscradUserWithGroups } from '../../user-management/user/entities/user/coscrad-user-with-groups';
import buildDummyUuid from '../../__tests__/utilities/buildDummyUuid';
import { PointCreated } from '../point/commands';
import { SpatialFeatureProperties } from '../point/entities/spatial-feature-properties.entity';

type PointTuple = [number, number];

export class GeometryViewModel {
    @ExternalEnum(
        {
            labelsAndValues: [{ label: 'point', value: GeometricFeatureType.point }],
            enumName: 'GeometricFeatureType',
            enumLabel: 'geometric feature type',
        },
        { description: 'the geometry type for this spatial feature', label: 'geometry type' }
    )
    type: GeometricFeatureType;

    @Tuple(
        {
            types: [CoscradDataType.FiniteNumber, CoscradDataType.FiniteNumber],
        },
        {
            label: 'coordinates',
            description: 'the geospatial coordinates for this point, line or polygon',
        }
    )
    coordinates: PointTuple | PointTuple[] | PointTuple[][];
}

@CoscradDataExample<EventSourcedSpatialFeatureViewModel>({
    example: {
        type: ResourceType.spatialFeature,
        id: buildDummyUuid(4),
        isPublished: true,
        name: buildMultilingualTextWithSingleItem('test point name'),
        accessControlList: new AccessControlList().toDTO(),
        tags: [],
        notes: {},
        connections: {},
        contributions: [],
        geometry: {
            type: GeometricFeatureType.point,
            coordinates: [-123, 52],
        },
        properties: {
            name: buildMultilingualTextWithSingleItem('the point'),
            alternativeNamesByLabel: {},
            description: buildMultilingualTextWithSingleItem('is pointing'),
        },
    },
})
export class EventSourcedSpatialFeatureViewModel {
    readonly type = ResourceType.spatialFeature;

    @ApiProperty({
        example: '12',
        description: 'uniquely identifies an entity from other entities of the same type',
    })
    @NonEmptyString({
        label: 'ID',
        description: 'uniquely identifies this amongst other spatial features',
    })
    readonly id: string;

    // @ComputedField
    // get name(): MultilingualText {
    //     return this.properties.name;
    // }
    @NestedDataType(MultilingualText, {
        description: `multilingual text name of the entity`,
        label: `name`,
    })
    name: MultilingualText;

    @NestedDataType(ContributionSummary, {
        label: 'contributions',
        description: 'a list of all descriptions to the development of this resource',
        isArray: true,
    })
    contributions: ContributionSummary[];

    @BooleanDataType({
        label: 'is published',
        description: 'indicates whether this resource is available to the public',
    })
    isPublished: boolean;

    @NestedDataType(AccessControlList, {
        label: 'access control list',
        description: 'includes lists of IDs for users and user groups who can read this resource',
    })
    accessControlList: AccessControlList;

    @NestedDataType(EventSourcedTagViewModel, {
        label: 'tags',
        description: 'a summary of the tags that have been applied to this resource',
        isArray: true,
    })
    tags: EventSourcedTagViewModel[];

    notes: Record<AggregateId, NoteRecordForResourceViewModel> = {};

    connections: Record<string, ConnectionRecordForResourceViewModel>;

    /**
     * We may need to make this a class so we can generate the API docs.
     */
    readonly geometry: GeometryViewModel;

    /**
     * This name is in keeping with the GEOJSON standard. It holds all non-geometry
     * properties that are associated with the identity of this spatial feature.
     */
    // @NestedDataType(SpatialFeatureProperties, {
    //     label: 'properties',
    //     description: `custom properties for this spatial feature (isolated per the GeoJSON standard)`,
    // })
    readonly properties: SpatialFeatureProperties;

    constructor(viewModelDto: {
        id: string;
        isPublished: boolean;
        accessControlList: DTO<AccessControlList>;
        contributions: DTO<ContributionSummary>[];
        tags: DTO<EventSourcedTagViewModel>[];
        notes: Record<AggregateId, NoteRecordForResourceViewModel>;
        connections: Record<string, ConnectionRecordForResourceViewModel>;
        geometry: DTO<GeometryViewModel>;
        properties: DTO<SpatialFeatureProperties>;
    }) {
        const {
            geometry,
            properties,
            id,
            tags,
            notes,
            connections,
            isPublished,
            contributions,
            accessControlList,
        } = viewModelDto;

        this.id = id;

        this.isPublished = isBoolean(isPublished) ? isPublished : false;

        this.accessControlList = new AccessControlList(accessControlList);

        this.tags = Array.isArray(tags) ? tags.map((t) => new EventSourcedTagViewModel(t)) : [];

        this.notes = isNonEmptyObject(notes) ? cloneToPlainObject(notes) : {};

        this.connections = isNonEmptyObject(connections) ? cloneToPlainObject(connections) : {};

        this.contributions = Array.isArray(contributions)
            ? contributions.map((c) => ContributionSummary.fromDto(c))
            : [];

        this.geometry = cloneToPlainObject(geometry);

        this.properties = new SpatialFeatureProperties(properties);

        // TODO replace this with a getter
        // We denormallize this because the client currently requires every resource to have a top-level `name`
        this.name = this.properties.name;
    }

    getAvailableCommands(): string[] {
        const allActions: string[] = [];

        if (this.isPublished) {
            allActions.push('UNPUBLISH_RESOURCE');
        } else {
            allActions.push('PUBLISH_RESOURCE');
        }

        /**
         * Note we could limit these to being bilingual (as a matter of UX)
         * by checking `if(this.name.hasTranslation()){...}` first.
         *
         * Note that in the future, we will bind this to the specifid property
         * being translated.
         */
        allActions.push('TRANSLATE_SPATIAL_FEATURE_NAME');

        allActions.push(
            'ADD_ALTERNATIVE_NAME_FOR_SPATIAL_FEATURE',
            'CREATE_NOTE_ABOUT_RESOURCE',
            'CONNECT_RESOURCES_WITH_NOTE',
            'TAG_RESOURCE',
            'DELETE_RESOURCE_OR_NOTE'
        );

        return allActions;
    }

    getCompositeIdentifier(): { type: ResourceType; id: string } {
        return {
            type: AggregateType.spatialFeature,
            id: this.id,
        };
    }

    public forUser(
        userWithGroups: CoscradUserWithGroups
    ): Maybe<EventSourcedSpatialFeatureViewModel> {
        if (this.isPublished || this.accessControlList.canUserWithGroups(userWithGroups)) {
            Object.assign(this, {
                actions: this.getAvailableCommands(),
            });

            return this;
        }

        return NotFound;
    }

    // TODO static fromPointCreated

    static fromDto(
        dto: DTO<EventSourcedSpatialFeatureViewModel>
    ): EventSourcedSpatialFeatureViewModel {
        return new EventSourcedSpatialFeatureViewModel(dto);
    }

    static fromPointCreated(event: PointCreated): EventSourcedSpatialFeatureViewModel {
        const {
            payload: {
                aggregateCompositeIdentifier: { id },
                // TODO rename this
                geometricFeature: location,
                name,
                description,
            },
        } = event;

        const instance = new EventSourcedSpatialFeatureViewModel({
            id,
            geometry: {
                type: GeometricFeatureType.point,
                coordinates: [location.coordinates.longitude, location.coordinates.lattitude],
            },
            properties: {
                name: buildMultilingualTextWithSingleItem(name.text, name.languageCode),
                alternativeNamesByLabel: {},
                description: buildMultilingualTextWithSingleItem(
                    description.text,
                    description.languageCode
                ),
            },
            isPublished: false,
            accessControlList: new AccessControlList(),
            contributions: [],
            connections: {},
            tags: [],
            notes: {},
        });

        return instance;
    }
}
