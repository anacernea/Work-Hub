package gba.leave.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.Schema;
import io.swagger.v3.oas.models.parameters.HeaderParameter;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springdoc.core.GroupedOpenApi;
import org.springdoc.core.customizers.OpenApiCustomiser;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.web.filter.ForwardedHeaderFilter;

@Configuration
public class SwaggerConfig {

    @Bean
    public GroupedOpenApi publicREST() {
        final String[] paths = { "/**" };
        return GroupedOpenApi.builder()
                .addOpenApiCustomiser(authorizationOpenApiCustomiser())
                .group("gbaleave-rest")
                .pathsToMatch(paths)
                .packagesToScan("gba.leave")
                .build();
    }

    @Value("${app.name}")
    private String appName;
    @Value("${app.version}")
    private String appVersion;
    @Value("${app.description}")
    private String appDescription;
    @Value("${app.contact.name}")
    private String appContactName;
    @Value("${app.contact.email}")
    private String appContactEmail;

    final String bearerSchema = "BearerAuth";

    @Bean
    public OpenAPI customOpenAPI() {

        return new OpenAPI()
                .components(new Components()
                        .addSecuritySchemes(bearerSchema,
                                new SecurityScheme()
                                        .name(bearerSchema)
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT"))
                        .addParameters("Authorization", new HeaderParameter()
                                .required(true)
                                .name("Authorization")
                                .in("header")
                                .description("Bearer")
                                .schema( new Schema()
                                        .type("string")
                                        .format("string"))
                        ))
                .info( new Info()
                        .title(appName)
                        .version(appVersion)
                        .description(appDescription)
                        .contact((new Contact())
                                .name(appContactName)
                                .email(appContactEmail))
                        .version(appVersion));
    }

    @Bean
    public OpenApiCustomiser authorizationOpenApiCustomiser() {
        return openApi -> openApi.getPaths().values().stream().flatMap(pathItem -> pathItem.readOperations().stream())
                .forEach(operation -> operation
                        .addSecurityItem((new SecurityRequirement()).addList(bearerSchema)));
    }
    @Bean
    ForwardedHeaderFilter forwardedHeaderFilter() {
        return new ForwardedHeaderFilter();
    }
}
