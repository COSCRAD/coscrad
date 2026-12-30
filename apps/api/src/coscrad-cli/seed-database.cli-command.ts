import { Inject } from '@nestjs/common';
import { HasAggregateId } from '../domain/types/HasAggregateId';
import { InternalError } from '../lib/errors/InternalError';
import { ArangoDatabaseProvider } from '../persistence/database/database.provider';
import { ArangoDocumentForAggregateRoot } from '../persistence/database/utilities/mapEntityDTOToDatabaseDocument';
import { CliCommand, CliCommandOption, CliCommandRunner } from './cli-command.decorator';
import { COSCRAD_LOGGER_TOKEN, ICoscradLogger } from './logging';

type SeedDatabaseOptions = {
    collectionName: string;
    docs: ArangoDocumentForAggregateRoot<HasAggregateId>[];
};

@CliCommand({
    name: 'seed-database',
    description: 'adds a given array of documents to a database collection by name',
})
export class SeedDatabaseCliCommand extends CliCommandRunner {
    constructor(
        private readonly databaseProvider: ArangoDatabaseProvider,
        @Inject(COSCRAD_LOGGER_TOKEN) private readonly logger: ICoscradLogger
    ) {
        super();
    }

    @CliCommandOption({
        flags: '--collectionName [collectionName]',
        description: `the name of the collection you are writing to`,
        required: true,
    })
    parseCollectionName(rawValue: string) {
        // todo check length \ allowed list

        return rawValue;
    }

    @CliCommandOption({
        flags: '--docs [docs]',
        description: 'the documents you want to append to the given collection',
        required: true,
    })
    parseDocs(rawValue: string): unknown[] {
        try {
            const parseResult = JSON.parse(rawValue);

            if (!Array.isArray(parseResult)) {
                // TODO clean up this logic
                // TODO make this a returned error
                const error = new InternalError(
                    `failed to parse command fsa from user input, docs: ${rawValue}`
                );

                this.logger.log(error.message);

                throw error;
            }

            return parseResult;
        } catch (error) {
            const internalError = new InternalError(
                `Failed to parse command fsa from user input, docs: ${rawValue}`,
                [error]
            );

            this.logger.log(internalError.message);

            throw internalError;
        }
    }

    async run(
        _passedParams: string[],
        { collectionName, docs }: SeedDatabaseOptions
    ): Promise<void> {
        await this.databaseProvider.getDatabaseForCollection(collectionName).createMany(docs);

        this.logger.log(
            `Successfully updated: ${collectionName} in database: ${this.databaseProvider
                .getDBInstance()
                .getDatabaseName()}`
        );
    }
}
