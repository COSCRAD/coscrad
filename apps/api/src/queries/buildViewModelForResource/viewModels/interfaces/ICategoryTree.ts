import { CategorizableCompositeIdentifier } from '../../../../domain/models/categories/types/ResourceOrNoteCompositeIdentifier';

export interface ICategoryTree {
    id: string;

    label: string;

    members: CategorizableCompositeIdentifier[];

    children: ICategoryTree[];
}
