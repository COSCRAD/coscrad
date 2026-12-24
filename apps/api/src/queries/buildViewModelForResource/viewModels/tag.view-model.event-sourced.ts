import {
    AggregateType,
    CategorizableCompositeIdentifier,
    CategorizableType,
    LanguageCode,
} from '@coscrad/api-interfaces';
import { NestedDataType, NonEmptyString } from '@coscrad/data-types';
import { ApiProperty } from '@nestjs/swagger';
import { buildMultilingualTextWithSingleItem } from '../../../domain/common/build-multilingual-text-with-single-item';
import { MultilingualText } from '../../../domain/common/entities/multilingual-text';
import { TagCreatedPayload } from '../../../domain/models/tag/commands/create-tag/tag-created.event';
import buildDummyUuid from '../../../domain/models/__tests__/utilities/buildDummyUuid';
import { AggregateId } from '../../../domain/types/AggregateId';
import cloneToPlainObject from '../../../lib/utilities/cloneToPlainObject';
import { CoscradDataExample } from '../../../test-data/utilities';
import { DTO } from '../../../types/DTO';
import { BaseEvent } from '../../event-sourcing';

@CoscradDataExample<EventSourcedTagViewModel>({
    example: {
        type: AggregateType.tag,
        id: buildDummyUuid(3),
        label: 'trees',
        name: buildMultilingualTextWithSingleItem('trees'),
        members: [],
    },
})
/**
 * We are moving to event sourcing of views for all resources and potentially all
 * aggregate roots. In the interim, we use our old state-based Tag view model
 * in the Tag query service. However, we need an event sourced tag model that
 * can help us create a denormalized representation of the tags for a given
 * resource. Hence the redundancy between this class and `TagViewModel`.
 */
export class EventSourcedTagViewModel {
    readonly type = AggregateType.tag;

    @NonEmptyString({
        label: 'ID',
        description: 'uniquely identifies this amongst other tags',
    })
    id: AggregateId;

    @ApiProperty({
        example: 'animals',
        description: 'the user-facing text for the tag',
    })
    @NonEmptyString({
        label: 'label',
        description: 'user-facing label that is unique to this tag',
    })
    label: string;

    @NestedDataType(MultilingualText, {
        label: 'name',
        description: 'name',
    })
    name: MultilingualText;

    // TODO add decorator
    members: CategorizableCompositeIdentifier[];

    constructor({ id, label, members }: DTO<EventSourcedTagViewModel>) {
        this.id = id;

        this.label = label;

        this.name = buildMultilingualTextWithSingleItem(this.label);

        // TODO clone
        this.members = members;
    }

    /**
     *
     * @returns A `Map` whose keys are categorizable types and whose values
     * are arrays of `UUIDs` for entities of the given type to which this tag has
     * been applied.
     */
    groupMembers(): Map<CategorizableType, AggregateId[]> {
        return this.members.reduce((acc, { type: categorizableType, id }) => {
            if (!acc.has(categorizableType)) {
                // initialize an empty array to hold IDs for categorizables of this type
                acc.set(categorizableType, []);
            }

            acc.get(categorizableType).push(id);

            return acc;
        }, new Map<CategorizableType, AggregateId[]>());
    }

    apply(event: BaseEvent): EventSourcedTagViewModel {
        const { payload, type: eventType } = event;

        if (this.isForMe(payload)) {
            if (eventType === 'TAG_CREATED') {
                const { label } = payload as TagCreatedPayload;

                this.label = label;

                /**
                 * We currently only support tag labels in English.
                 *
                 * In the future, we may want to make these translateable.
                 */
                this.name = buildMultilingualTextWithSingleItem(label, LanguageCode.English);

                return this;
            }

            /**
             * TODO We eventually want to join in the full view model for each
             * resource or note that is a member for efficiency.
             */
            if (eventType === 'RESOURCE_OR_NOTE_CREATED') {
                // const { taggedMemberCompositeIdentifier } = payload as ResourceOrNoteTaggedPayload;

                // this.members = this.members.concat(taggedMemberCompositeIdentifier);

                return this;
            }
        }

        return this;
    }

    /**
     * @param events A temporally ordered event history, filtered for this particular aggregate.
     * @returns `DigitalTextViewModel`
     */
    applyStream(events: BaseEvent[]) {
        return events.reduce((viewModel, event) => viewModel.apply(event), this);
    }

    private isForMe({
        aggregateCompositeIdentifier: { type, id },
    }: {
        aggregateCompositeIdentifier: { type: string; id: string };
    }) {
        return type === this.type && id === this.id;
    }

    public toDto(): DTO<EventSourcedTagViewModel> {
        return cloneToPlainObject(this);
    }

    public static fromDto(dto: DTO<EventSourcedTagViewModel>) {
        return new EventSourcedTagViewModel(dto);
    }
}
