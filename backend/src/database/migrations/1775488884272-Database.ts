import { MigrationInterface, QueryRunner } from "typeorm";

export class Database1775488884272 implements MigrationInterface {
    name = 'Database1775488884272'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`permissions\` DROP COLUMN \`url\``);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`permissions\` ADD \`url\` varchar(255) NOT NULL`);
    }

}
