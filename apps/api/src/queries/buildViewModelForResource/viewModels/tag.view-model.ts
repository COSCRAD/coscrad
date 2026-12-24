import { CategorizableType, ITagViewModel } from '@coscrad/api-interfaces';
import { ExternalEnum, NestedDataType, NonEmptyString } from '@coscrad/data-types';
import { Tag } from '../../../domain/models/tag/tag.entity';
import cloneToPlainObject from '../../../lib/utilities/cloneToPlainObject';
import { BaseViewModel } from './base.view-model';

// TODO remove this duplicate declaration
class CategorizableCompositeIdentifier {
    @ExternalEnum(
        {
            enumName: 'CategorizableType',
            enumLabel: 'type',
            labelsAndValues: Array.from(
                Object.entries(CategorizableType).map(([label, value]) => ({
                    label,
                    value,
                }))
            ),
        },
        {
            label: 'type',
            description: 'identifies the parent collection for this tagged entity',
        }
    )
    type: CategorizableType;

    @NonEmptyString({
        label: 'ID',
        description: 'uniquely identifies this amongst entities of the same type',
    })
    id: string;
}

export class TagViewModel extends BaseViewModel implements ITagViewModel {
    @NonEmptyString({
        label: 'label',
        description: 'unique user-facing label for this tag',
    })
    readonly label: string;

    @NestedDataType(CategorizableCompositeIdentifier, {
        label: 'members',
        description: 'a list of global references to all entities that have this tag',
    })
    readonly members: CategorizableCompositeIdentifier[];

    constructor(tag: Tag) {
        super(tag);

        const { label, members } = tag;

        this.label = label;

        // Avoid shared references- composite IDs are plain objects not instances in our system
        this.members = Array.isArray(members) ? cloneToPlainObject(members) : [];
    }
}
