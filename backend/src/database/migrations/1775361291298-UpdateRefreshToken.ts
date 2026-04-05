import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateRefreshToken1775361291298 implements MigrationInterface {
  name = 'UpdateRefreshToken1775361291298';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` ADD \`ipAddress\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` ADD \`userAgent\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` ADD \`device\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` ADD \`browser\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` ADD \`os\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` DROP FOREIGN KEY \`FK_c56cd9b987d620d0ec1eb7abcbf\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` CHANGE \`expiresAt\` \`expiresAt\` timestamp NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` CHANGE \`staff_id\` \`staff_id\` int NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`permissions\` CHANGE \`description\` \`description\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`roles\` CHANGE \`description\` \`description\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`staffs\` DROP FOREIGN KEY \`FK_346ddd9d261ae4468d03f50bb41\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`staffs\` CHANGE \`name\` \`name\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`staffs\` CHANGE \`lastLoginAt\` \`lastLoginAt\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`staffs\` CHANGE \`role_id\` \`role_id\` int NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX \`IDX_4542dd2f38a61354a040ba9fd5\` ON \`refresh_tokens\` (\`token\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` ADD CONSTRAINT \`FK_c56cd9b987d620d0ec1eb7abcbf\` FOREIGN KEY (\`staff_id\`) REFERENCES \`staffs\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`staffs\` ADD CONSTRAINT \`FK_346ddd9d261ae4468d03f50bb41\` FOREIGN KEY (\`role_id\`) REFERENCES \`roles\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`staffs\` DROP FOREIGN KEY \`FK_346ddd9d261ae4468d03f50bb41\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` DROP FOREIGN KEY \`FK_c56cd9b987d620d0ec1eb7abcbf\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_4542dd2f38a61354a040ba9fd5\` ON \`refresh_tokens\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`staffs\` CHANGE \`role_id\` \`role_id\` int NULL DEFAULT 'NULL'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`staffs\` CHANGE \`lastLoginAt\` \`lastLoginAt\` timestamp NULL DEFAULT 'NULL'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`staffs\` CHANGE \`name\` \`name\` varchar(255) NULL DEFAULT 'NULL'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`staffs\` ADD CONSTRAINT \`FK_346ddd9d261ae4468d03f50bb41\` FOREIGN KEY (\`role_id\`) REFERENCES \`roles\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`roles\` CHANGE \`description\` \`description\` varchar(255) NULL DEFAULT 'NULL'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`permissions\` CHANGE \`description\` \`description\` varchar(255) NULL DEFAULT 'NULL'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` CHANGE \`staff_id\` \`staff_id\` int NULL DEFAULT 'NULL'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` CHANGE \`expiresAt\` \`expiresAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP() ON UPDATE CURRENT_TIMESTAMP()`,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` ADD CONSTRAINT \`FK_c56cd9b987d620d0ec1eb7abcbf\` FOREIGN KEY (\`staff_id\`) REFERENCES \`staffs\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` DROP COLUMN \`os\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` DROP COLUMN \`browser\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` DROP COLUMN \`device\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` DROP COLUMN \`userAgent\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_tokens\` DROP COLUMN \`ipAddress\``,
    );
  }
}
