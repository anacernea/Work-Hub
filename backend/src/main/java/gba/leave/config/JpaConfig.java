package gba.leave.config;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.orm.jpa.EntityManagerFactoryBuilder;
import org.springframework.context.annotation.AdviceMode;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.orm.jpa.JpaTransactionManager;
import org.springframework.orm.jpa.LocalContainerEntityManagerFactoryBean;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.EnableTransactionManagement;

import javax.persistence.EntityManagerFactory;
import javax.sql.DataSource;
import java.util.Properties;

@Configuration
@EnableJpaRepositories(
        basePackages = {"gba.leave.repository"},
        entityManagerFactoryRef = "gbaleaveEntityManagerFactory",
        transactionManagerRef = "gbaleaveTransactionManager",
        repositoryImplementationPostfix = "Implementation")
@EnableTransactionManagement(mode = AdviceMode.ASPECTJ)
@EntityScan(
        basePackages = {"gba.tech.gbaleave.entity"} )
public class JpaConfig {

    @ConfigurationProperties(prefix = "gba.datasource")
    @Bean(name = "hikariGbaleaveConfig")
    @Primary
    public HikariConfig hikariGtConfig(){
        return new HikariConfig();
    }

    @Bean(name = "gbaleaveDataSource")
    @Primary
    public DataSource gbaleaveDataSource() {
        HikariConfig config = hikariGtConfig();

        Properties properties = new Properties();
        properties.put("v$session.program", "gbaleave");
        config.setDataSourceProperties(properties);

        HikariDataSource dataSource = new HikariDataSource(config);

        return dataSource;
    }

    @Bean(name = "gbaleaveEntityManagerFactoryBean")
    public LocalContainerEntityManagerFactoryBean gbaleaveEntityManagerFactoryBean(
            EntityManagerFactoryBuilder builder) {
        return builder
                .dataSource(gbaleaveDataSource())
                .packages("gba.leave")
                .persistenceUnit("gbaleavePersistence")
                .build();
    }

    @Primary
    @Bean(name = "gbaleaveEntityManagerFactory")
    public EntityManagerFactory gbaleaveEntityManagerFactory(
            @Qualifier("gbaleaveEntityManagerFactoryBean") LocalContainerEntityManagerFactoryBean builder) {
        return builder.getObject();
    }

    @Primary
    @Bean(name = "gbaleaveTransactionManager")
    public PlatformTransactionManager gbaleaveTransactionManager(
            final @Qualifier("gbaleaveEntityManagerFactory")
            EntityManagerFactory datastoreEntityManagerFactory) {
        return new JpaTransactionManager(datastoreEntityManagerFactory);
    }
}
