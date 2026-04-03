package nexootaku.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.SchedulingConfigurer;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;
import org.springframework.scheduling.config.ScheduledTaskRegistrar;

/**
 * Configuration class for customizing Spring's scheduled task execution.
 * <p>
 * This class implements {@link SchedulingConfigurer} to define a custom
 * {@link ThreadPoolTaskScheduler}, allowing for multi-threaded execution
 * of tasks annotated with {@code @Scheduled}.
 * </p>
 */
@Configuration
public class SchedulerConfig implements SchedulingConfigurer {

    /**
     * Configures the task registrar with a custom thread pool scheduler.
     * <p>
     * It initializes a pool of 5 threads with a specific name prefix
     * to improve monitoring and ensure that scheduled tasks do not
     * block each other.
     * </p>
     *
     * @param taskRegistrar the registrar used to register scheduled tasks.
     */
    @Override
    public void configureTasks(ScheduledTaskRegistrar taskRegistrar) {
        ThreadPoolTaskScheduler threadPoolTaskScheduler = new ThreadPoolTaskScheduler();
        threadPoolTaskScheduler.setPoolSize(5);
        threadPoolTaskScheduler.setThreadNamePrefix("scheduled-task-");
        threadPoolTaskScheduler.initialize();

        taskRegistrar.setTaskScheduler(threadPoolTaskScheduler);
    }
}